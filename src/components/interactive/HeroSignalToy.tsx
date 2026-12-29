import { useEffect, useRef, useState } from 'preact/hooks';

interface Burst {
  pos: number;
  amp: number;
}

/**
 * Precision interactive multisensory temporal-fusion monitor for the hero.
 * Fine-line coordinate grid, live detector score, click/tap to inject a burst (~4 KB JS).
 */
export default function HeroSignalToy() {
  const [noisy, setNoisy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [frame, setFrame] = useState(0);

  const phaseRef = useRef(0);
  const burstsRef = useRef<Burst[]>([{ pos: 0.28, amp: 1.0 }]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || paused) return;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phaseRef.current += dt * 1.9;

      burstsRef.current = burstsRef.current
        .map((b) => ({ ...b, pos: b.pos + dt * 0.34 }))
        .filter((b) => b.pos <= 1.2);

      setFrame((f) => (f + 1) % 10000);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  const fireBurst = () => {
    burstsRef.current = [...burstsRef.current.slice(-3), { pos: 0.04, amp: 1.0 }];
    setFrame((f) => f + 1);
  };

  const width = 460;
  const height = 228;
  const padL = 36;
  const padR = 16;
  const plotW = width - padL - padR;
  const samples = 90;
  const t = phaseRef.current;

  const evalBurst = (u: number) => {
    let s = 0;
    for (const b of burstsRef.current) {
      const d = u - b.pos;
      s += b.amp * Math.exp(-(d * d) / 0.0038);
    }
    return s;
  };

  const noise = (i: number, salt: number) =>
    noisy
      ? (Math.sin(i * 2.1 + t * 5.2 + salt) * 0.55 + Math.cos(i * 3.7 - t * 3.4 + salt) * 0.45) * 9
      : (Math.sin(i * 1.7 + t * 2.4 + salt) * 0.5 + Math.cos(i * 2.9 - t * 1.9 + salt) * 0.5) * 2.2;

  const ch1Pts: string[] = [];
  const ch2Pts: string[] = [];
  const fusedPts: string[] = [];

  let peak = 0;

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const x = padL + u * plotW;

    const b1 = evalBurst(u);
    const b2 = evalBurst(u - 0.035);

    const y1 = 58 - b1 * 28 + noise(i, 0.5);
    const y2 = 118 - b2 * 26 + noise(i, 2.1);

    const fused = Math.min(1.2, b1 * b2 * 1.55 + 0.22 * (b1 + b2));
    if (fused > peak) peak = fused;
    const yf = 196 - fused * 44;

    ch1Pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y1.toFixed(1)}`);
    ch2Pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y2.toFixed(1)}`);
    fusedPts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yf.toFixed(1)}`);
  }

  const detected = peak > 0.65;
  const fusedArea = `${fusedPts.join(' ')} L${(padL + plotW).toFixed(1)},196 L${padL},196 Z`;

  return (
    <div class="instrument-card" data-frame={frame}>
      <div class="instrument-header">
        <span class="instrument-label">Temporal Fusion Monitor · NLFw</span>
        <span class="instrument-status" data-active={detected ? 'true' : 'false'}>
          {detected ? `score ${peak.toFixed(2)} · event` : `score ${peak.toFixed(2)} · idle`}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          cursor: 'crosshair',
          borderRadius: '6px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        role="img"
        aria-label="Interactive dual-channel temporal signal fusion plot. Click to inject a burst."
        onClick={fireBurst}
      >
        {/* Fine vertical coordinate grid */}
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => {
          const x = padL + u * plotW;
          return <line key={u} x1={x} y1="14" x2={x} y2="206" stroke="var(--border)" stroke-width="0.7" />;
        })}

        {/* Channel baselines & threshold */}
        <line x1={padL} y1="58" x2={width - padR} y2="58" stroke="var(--border)" stroke-width="0.9" />
        <line x1={padL} y1="118" x2={width - padR} y2="118" stroke="var(--border)" stroke-width="0.9" />
        <line x1={padL} y1="196" x2={width - padR} y2="196" stroke="var(--border)" stroke-width="0.9" />
        <line
          x1={padL}
          y1="168"
          x2={width - padR}
          y2="168"
          stroke="var(--border-strong)"
          stroke-width="0.8"
          stroke-dasharray="3 3"
        />

        {/* Axis labels */}
        <text x="10" y="61" font-size="9.5" font-family="var(--font-mono)" fill="var(--teal)">
          x₁
        </text>
        <text x="10" y="121" font-size="9.5" font-family="var(--font-mono)" fill="var(--coral)">
          x₂
        </text>
        <text x="10" y="199" font-size="9.5" font-family="var(--font-mono)" fill="var(--accent-text)">
          y
        </text>

        {/* Waveforms */}
        <path d={ch1Pts.join(' ')} fill="none" stroke="var(--teal)" stroke-width="1.45" />
        <path d={ch2Pts.join(' ')} fill="none" stroke="var(--coral)" stroke-width="1.45" />
        <path d={fusedArea} fill="var(--accent)" fill-opacity="0.11" />
        <path d={fusedPts.join(' ')} fill="none" stroke="var(--accent)" stroke-width="1.9" />

        <text
          x={width - padR}
          y="219"
          text-anchor="end"
          font-size="9"
          font-family="var(--font-mono)"
          fill="var(--muted)"
        >
          click plot to inject burst · t →
        </text>
      </svg>

      <div class="instrument-controls">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          <button type="button" class="ctrl-btn" onClick={fireBurst}>
            + Inject burst
          </button>
          <button
            type="button"
            class="ctrl-btn"
            data-active={noisy ? 'true' : 'false'}
            onClick={() => setNoisy((n) => !n)}
          >
            {noisy ? 'Noise: high' : 'Noise: low'}
          </button>
        </div>
        <button
          type="button"
          class="ctrl-btn"
          data-active={paused ? 'true' : 'false'}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
    </div>
  );
}
