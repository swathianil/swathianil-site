import { useMemo, useState } from 'preact/hooks';

type FusionMode = 'all' | 'lf' | 'nlf' | 'nlfw';

interface StepData {
  t: number;
  truth: boolean;
  ch1: number;
  ch2: number;
  lf: number;
  nlf: number;
  nlfw: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number) {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function simulateMultisensory(
  steps: number,
  burstLength: number,
  noiseStd: number,
  windowW: number,
  lag: number,
  seed: number
): { rows: StepData[]; sepLF: number; sepNLF: number; sepNLFw: number } {
  const rand = mulberry32(seed);
  const truth = new Array<boolean>(steps).fill(false);

  // Place two naturalistic temporal bursts across the timeline
  const starts = [12, 38];
  for (const s of starts) {
    for (let k = 0; k < burstLength; k++) {
      if (s + k < steps) truth[s + k] = true;
    }
  }

  const ch1 = new Array<number>(steps).fill(0);
  const ch2 = new Array<number>(steps).fill(0);

  for (let t = 0; t < steps; t++) {
    const s1 = truth[t] ? 1.0 : 0.0;
    // Second channel experiences an optional temporal lag
    const laggedIdx = t - lag;
    const s2 = laggedIdx >= 0 && laggedIdx < steps && truth[laggedIdx] ? 1.0 : 0.0;

    ch1[t] = s1 + gauss(rand) * noiseStd;
    ch2[t] = s2 + gauss(rand) * noiseStd;
  }

  // Raw scores
  const rawLF = ch1.map((v, i) => 0.5 * (v + ch2[i]));
  const relu = (x: number) => Math.max(0, x);
  const rawNLF = ch1.map((v, i) => relu(v) * relu(ch2[i]));
  const rawNLFw = ch1.map((_, t) => {
    const half = Math.floor(windowW / 2);
    let pool1 = 0;
    let pool2 = 0;
    let count = 0;
    for (let dt = -half; dt <= half; dt++) {
      const idx = t + dt;
      if (idx >= 0 && idx < steps) {
        pool1 += relu(ch1[idx]);
        pool2 += relu(ch2[idx]);
        count++;
      }
    }
    const m1 = pool1 / Math.max(1, count);
    const m2 = pool2 / Math.max(1, count);
    return m1 * m2 + 0.25 * (m1 + m2);
  });

  // Normalise each detector to [0, 1] for visual comparison
  const norm = (arr: number[]) => {
    const mn = Math.min(...arr);
    const mx = Math.max(...arr);
    const span = Math.max(1e-5, mx - mn);
    return arr.map((v) => (v - mn) / span);
  };

  const lf = norm(rawLF);
  const nlf = norm(rawNLF);
  const nlfw = norm(rawNLFw);

  // Compute signal-vs-background separation (mean during burst minus mean during background)
  const sep = (arr: number[]) => {
    let inSum = 0;
    let inN = 0;
    let outSum = 0;
    let outN = 0;
    for (let t = 0; t < steps; t++) {
      // Allow detection inside burst or within lag tolerance
      const active = truth[t] || (t - lag >= 0 && truth[t - lag]);
      if (active) {
        inSum += arr[t];
        inN++;
      } else {
        outSum += arr[t];
        outN++;
      }
    }
    return Math.max(0, inSum / Math.max(1, inN) - outSum / Math.max(1, outN));
  };

  const rows: StepData[] = Array.from({ length: steps }, (_, t) => ({
    t,
    truth: truth[t],
    ch1: ch1[t],
    ch2: ch2[t],
    lf: lf[t],
    nlf: nlf[t],
    nlfw: nlfw[t],
  }));

  return {
    rows,
    sepLF: sep(lf),
    sepNLF: sep(nlf),
    sepNLFw: sep(nlfw),
  };
}

export default function MultisensoryFusionExplorer() {
  const [burstLength, setBurstLength] = useState(6);
  const [noiseStd, setNoiseStd] = useState(0.45);
  const [windowW, setWindowW] = useState(5);
  const [lag, setLag] = useState(2);
  const [seed, setSeed] = useState(7);
  const [mode, setMode] = useState<FusionMode>('all');

  const steps = 60;

  const { rows, sepLF, sepNLF, sepNLFw } = useMemo(
    () => simulateMultisensory(steps, burstLength, noiseStd, windowW, lag, seed),
    [burstLength, noiseStd, windowW, lag, seed]
  );

  const width = 640;
  const height = 290;
  const padL = 42;
  const padR = 16;
  const plotW = width - padL - padR;

  const xOf = (t: number) => padL + (t / (steps - 1)) * plotW;

  const mapPath = (getter: (r: StepData) => number, yTop: number, yBot: number, minV: number, maxV: number) =>
    rows
      .map((r, i) => {
        const clamped = Math.max(minV, Math.min(maxV, getter(r)));
        const frac = (clamped - minV) / (maxV - minV);
        const y = yBot - frac * (yBot - yTop);
        return `${i === 0 ? 'M' : 'L'}${xOf(r.t).toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const pCh1 = mapPath((r) => r.ch1, 24, 84, -1.2, 2.2);
  const pCh2 = mapPath((r) => r.ch2, 102, 162, -1.2, 2.2);
  const pLF = mapPath((r) => r.lf, 192, 266, 0, 1);
  const pNLF = mapPath((r) => r.nlf, 192, 266, 0, 1);
  const pNLFw = mapPath((r) => r.nlfw, 192, 266, 0, 1);

  // Shaded burst intervals
  const burstBands = [
    { start: 12, end: Math.min(steps - 1, 12 + burstLength - 1) },
    { start: 38, end: Math.min(steps - 1, 38 + burstLength - 1) },
  ];

  return (
    <figure class="interactive-card" aria-label="Interactive multisensory temporal fusion explorer">
      <div class="interactive-header">
        <span class="interactive-title">
          Interactive Explorer · Linear (LF) vs. Nonlinear (NLF) vs. Windowed (NLFw)
        </span>
        <button type="button" class="mini-btn" onClick={() => setSeed((s) => s + 1)}>
          Resample noise (#{seed})
        </button>
      </div>

      <div class="mode-tabs" role="tablist" aria-label="Filter detector curves">
        {(
          [
            ['all', 'Compare All'],
            ['lf', 'LF (Linear)'],
            ['nlf', 'NLF (Instantaneous)'],
            ['nlfw', 'NLFw (Sliding Window)'],
          ] as [FusionMode, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            class="ctrl-btn"
            data-active={mode === key ? 'true' : 'false'}
            onClick={() => setMode(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div class="interactive-controls">
        <label class="control-group">
          <span class="control-label">
            <span>Burst length (L steps)</span>
            <code>{burstLength}</code>
          </span>
          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={burstLength}
            onInput={(e) => setBurstLength(parseInt((e.target as HTMLInputElement).value, 10))}
          />
        </label>

        <label class="control-group">
          <span class="control-label">
            <span>Cross-channel lag (Δt)</span>
            <code>{lag} steps</code>
          </span>
          <input
            type="range"
            min="0"
            max="4"
            step="1"
            value={lag}
            onInput={(e) => setLag(parseInt((e.target as HTMLInputElement).value, 10))}
          />
        </label>

        <label class="control-group">
          <span class="control-label">
            <span>Background noise (σ)</span>
            <code>{noiseStd.toFixed(2)}</code>
          </span>
          <input
            type="range"
            min="0.15"
            max="0.90"
            step="0.05"
            value={noiseStd}
            onInput={(e) => setNoiseStd(parseFloat((e.target as HTMLInputElement).value))}
          />
        </label>

        <label class="control-group">
          <span class="control-label">
            <span>NLFw sliding window (w)</span>
            <code>{windowW} steps</code>
          </span>
          <input
            type="range"
            min="1"
            max="9"
            step="2"
            value={windowW}
            onInput={(e) => setWindowW(parseInt((e.target as HTMLInputElement).value, 10))}
          />
        </label>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          background: 'var(--bg)',
          borderRadius: '12px',
          border: '1px solid var(--border)',
        }}
        role="img"
        aria-label="Two noisy sensory channels and fused detector scores over 60 time steps"
      >
        {/* Ground-truth burst windows */}
        {burstBands.map((b, idx) => (
          <rect
            key={idx}
            x={xOf(b.start)}
            y={14}
            width={Math.max(8, xOf(b.end) - xOf(b.start))}
            height={height - 32}
            rx="4"
            fill="var(--indigo)"
            fill-opacity="0.08"
          />
        ))}

        {/* Track baselines */}
        <line x1={padL} x2={width - padR} y1={84} y2={84} stroke="var(--border)" />
        <line x1={padL} x2={width - padR} y1={162} y2={162} stroke="var(--border)" />
        <line x1={padL} x2={width - padR} y1={266} y2={266} stroke="var(--border)" />
        <line x1={padL} x2={width - padR} y1={229} y2={229} stroke="var(--border-strong)" stroke-dasharray="3 4" />

        {/* Track labels */}
        <text x={padL + 4} y="20" font-size="10.5" font-family="var(--font-mono)" fill="var(--teal)" font-weight="600">
          CHANNEL 1 (AUDIO / STREAM A)
        </text>
        <text x={padL + 4} y="98" font-size="10.5" font-family="var(--font-mono)" fill="var(--coral)" font-weight="600">
          CHANNEL 2 (VISUAL / STREAM B, LAG Δt={lag})
        </text>
        <text x={padL + 4} y="185" font-size="10.5" font-family="var(--font-mono)" fill="var(--indigo)" font-weight="600">
          FUSED DETECTOR OUTPUT (SHADED = TRUE BURST)
        </text>

        {/* Channel curves */}
        <path d={pCh1} fill="none" stroke="var(--teal)" stroke-width="2" />
        <path d={pCh2} fill="none" stroke="var(--coral)" stroke-width="2" />

        {/* Detector curves */}
        {(mode === 'all' || mode === 'lf') && (
          <path d={pLF} fill="none" stroke="var(--muted)" stroke-width="1.8" stroke-dasharray="4 4" />
        )}
        {(mode === 'all' || mode === 'nlf') && (
          <path d={pNLF} fill="none" stroke="var(--ochre)" stroke-width="2" stroke-opacity="0.9" />
        )}
        {(mode === 'all' || mode === 'nlfw') && (
          <path d={pNLFw} fill="none" stroke="var(--indigo)" stroke-width="3" stroke-linecap="round" />
        )}

        <text x={width - padR} y="282" text-anchor="end" font-size="10" font-family="var(--font-mono)" fill="var(--muted)">
          time step t →
        </text>
      </svg>

      <div class="metrics-strip">
        <div class="metric-box">
          <div class="metric-label">LF separation (dashed)</div>
          <div class="metric-val">{(sepLF * 100).toFixed(0)}%</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">NLF separation (ochre)</div>
          <div class="metric-val" style={{ color: 'var(--ochre)' }}>
            {(sepNLF * 100).toFixed(0)}%
          </div>
        </div>
        <div class="metric-box">
          <div class="metric-label">NLFw separation (indigo)</div>
          <div class="metric-val" style={{ color: 'var(--indigo)' }}>
            {(sepNLFw * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      <figcaption style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '0.8rem' }}>
        Synthetic pedagogical simulation illustrating the intuition behind <strong>LF</strong>,{' '}
        <strong>NLF</strong>, and <strong>NLFw</strong>. Increase cross-channel lag (Δt &gt; 0) and
        burst length to watch instantaneous <strong>NLF</strong> drop while windowed{' '}
        <strong>NLFw</strong> cleanly isolates the burst.
      </figcaption>
    </figure>
  );
}
