import { useMemo, useState } from 'preact/hooks';

interface TrialPoint {
  trial: number;
  q1: number;
  q2: number;
  pChoose1: number;
  choice: 1 | 2;
  reward: 0 | 1;
  cumReward: number;
}

// Deterministic PRNG (Mulberry32) so simulations are reproducible per seed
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

function simulateBandit(
  trials: number,
  alpha: number,
  beta: number,
  p1: number,
  p2: number,
  seed: number
): TrialPoint[] {
  const rand = mulberry32(seed);
  let q1 = 0.5;
  let q2 = 0.5;
  let cumReward = 0;
  const out: TrialPoint[] = [];

  for (let t = 1; t <= trials; t++) {
    const diff = beta * (q1 - q2);
    const pChoose1 = 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, diff))));
    const choice: 1 | 2 = rand() < pChoose1 ? 1 : 2;
    const rewardProb = choice === 1 ? p1 : p2;
    const reward: 0 | 1 = rand() < rewardProb ? 1 : 0;
    cumReward += reward;

    if (choice === 1) {
      q1 = q1 + alpha * (reward - q1);
    } else {
      q2 = q2 + alpha * (reward - q2);
    }

    out.push({ trial: t, q1, q2, pChoose1, choice, reward, cumReward });
  }
  return out;
}

export default function BanditExplorer() {
  const [alpha, setAlpha] = useState(0.25);
  const [beta, setBeta] = useState(4.0);
  const [p1, setP1] = useState(0.75);
  const [p2, setP2] = useState(0.35);
  const [seed, setSeed] = useState(42);
  const trials = 60;

  const data = useMemo(
    () => simulateBandit(trials, alpha, beta, p1, p2, seed),
    [alpha, beta, p1, p2, seed]
  );

  const width = 620;
  const height = 230;
  const pad = { top: 18, right: 16, bottom: 32, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xScale = (t: number) => pad.left + ((t - 1) / (trials - 1)) * plotW;
  const yScale = (v: number) => pad.top + (1 - v) * plotH;

  const pathQ1 = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${xScale(d.trial).toFixed(1)},${yScale(d.q1).toFixed(1)}`)
    .join(' ');
  const pathQ2 = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${xScale(d.trial).toFixed(1)},${yScale(d.q2).toFixed(1)}`)
    .join(' ');

  const bestArm = p1 >= p2 ? 1 : 2;
  const optimalChoices = data.filter((d) => d.choice === bestArm).length;
  const totalReward = data[data.length - 1]?.cumReward ?? 0;
  const optimalRate = Math.round((optimalChoices / trials) * 100);
  const finalQ1 = data[data.length - 1]?.q1 ?? 0.5;
  const finalQ2 = data[data.length - 1]?.q2 ?? 0.5;

  return (
    <figure class="interactive-card" aria-label="Interactive two-armed Bernoulli bandit simulation">
      <div class="interactive-header">
        <span class="interactive-title">Interactive Explorer · Rescorla–Wagner Two-Armed Bandit</span>
        <button
          type="button"
          class="mini-btn"
          onClick={() => setSeed((s) => s + 1)}
        >
          Resample (seed #{seed})
        </button>
      </div>

      <div class="interactive-controls">
        <label class="control-group">
          <span class="control-label">
            <span>Learning rate (α)</span>
            <code>{alpha.toFixed(2)}</code>
          </span>
          <input
            type="range"
            min="0.02"
            max="0.95"
            step="0.01"
            value={alpha}
            onInput={(e) => setAlpha(parseFloat((e.target as HTMLInputElement).value))}
          />
        </label>

        <label class="control-group">
          <span class="control-label">
            <span>Inverse temperature (β)</span>
            <code>{beta.toFixed(1)}</code>
          </span>
          <input
            type="range"
            min="0.2"
            max="12"
            step="0.2"
            value={beta}
            onInput={(e) => setBeta(parseFloat((e.target as HTMLInputElement).value))}
          />
        </label>

        <label class="control-group">
          <span class="control-label">
            <span>Arm 1 reward prob (p₁)</span>
            <code>{p1.toFixed(2)}</code>
          </span>
          <input
            type="range"
            min="0.05"
            max="0.95"
            step="0.05"
            value={p1}
            onInput={(e) => setP1(parseFloat((e.target as HTMLInputElement).value))}
          />
        </label>

        <label class="control-group">
          <span class="control-label">
            <span>Arm 2 reward prob (p₂)</span>
            <code>{p2.toFixed(2)}</code>
          </span>
          <input
            type="range"
            min="0.05"
            max="0.95"
            step="0.05"
            value={p2}
            onInput={(e) => setP2(parseFloat((e.target as HTMLInputElement).value))}
          />
        </label>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="Estimated Q-values over 60 trials for Arm 1 and Arm 2"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
          <g key={tick}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={yScale(tick)}
              y2={yScale(tick)}
              stroke="var(--border)"
              stroke-dasharray={tick === 0.5 ? '3 3' : undefined}
            />
            <text
              x={pad.left - 8}
              y={yScale(tick) + 4}
              text-anchor="end"
              font-size="11"
              fill="var(--muted)"
              font-family="var(--font-mono)"
            >
              {tick.toFixed(2)}
            </text>
          </g>
        ))}

        {/* True underlying reward probability reference lines */}
        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={yScale(p1)}
          y2={yScale(p1)}
          stroke="var(--accent)"
          stroke-opacity="0.35"
          stroke-dasharray="4 4"
        />
        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={yScale(p2)}
          y2={yScale(p2)}
          stroke="var(--warm)"
          stroke-opacity="0.35"
          stroke-dasharray="4 4"
        />

        {/* Q-value trajectories */}
        <path d={pathQ1} fill="none" stroke="var(--accent)" stroke-width="2.4" />
        <path d={pathQ2} fill="none" stroke="var(--warm)" stroke-width="2.4" />

        {/* Trial-by-trial choice/reward dots along the bottom strip */}
        {data.map((d) => (
          <circle
            key={d.trial}
            cx={xScale(d.trial)}
            cy={d.choice === 1 ? height - 16 : height - 8}
            r={d.reward ? 2.5 : 1.7}
            fill={d.choice === 1 ? 'var(--accent)' : 'var(--warm)'}
            fill-opacity={d.reward ? 0.95 : 0.25}
          />
        ))}

        {/* Legend */}
        <g transform={`translate(${pad.left + 8}, ${pad.top + 4})`}>
          <line x1="0" x2="14" y1="0" y2="0" stroke="var(--accent)" stroke-width="2.5" />
          <text x="20" y="4" font-size="11" fill="var(--text-secondary)" font-family="var(--font-mono)">
            Q₁(t) [true {p1.toFixed(2)}]
          </text>
          <line x1="160" x2="174" y1="0" y2="0" stroke="var(--warm)" stroke-width="2.5" />
          <text x="180" y="4" font-size="11" fill="var(--text-secondary)" font-family="var(--font-mono)">
            Q₂(t) [true {p2.toFixed(2)}]
          </text>
        </g>
      </svg>

      <div class="metrics-strip">
        <div class="metric-box">
          <div class="metric-label">Total reward</div>
          <div class="metric-val">
            {totalReward} / {trials}
          </div>
        </div>
        <div class="metric-box">
          <div class="metric-label">Optimal-arm choices</div>
          <div class="metric-val">{optimalRate}%</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">Final Q₁ / Q₂</div>
          <div class="metric-val">
            {finalQ1.toFixed(2)} / {finalQ2.toFixed(2)}
          </div>
        </div>
      </div>

      <figcaption style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.75rem' }}>
        Synthetic simulation only. Dashed lines show true arm probabilities; bottom dots mark chosen arm
        (solid = rewarded, faint = unrewarded). Adjust α and β to inspect exploration–exploitation trade-offs.
      </figcaption>
    </figure>
  );
}
