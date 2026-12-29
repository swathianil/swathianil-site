import { useEffect, useRef, useState } from 'preact/hooks';

interface Pulse {
  pos: number;
  strength: number;
  channel: 'both' | 'a' | 'b';
}

/**
 * Lightweight, playful interactive multisensory signal-fusion toy for the hero section.
 * Uses pure SVG paths updated via requestAnimationFrame (~3 KB gzipped, zero WebGL).
 */
export default function HeroSignalToy() {
  const [noisy, setNoisy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [burstCount, setBurstCount] = useState(0);
  const [frame, setFrame] = useState(0);

  const phaseRef = useRef(0);
  const pulsesRef = useRef<Pulse[]>([{ pos: 0.25, strength: 1.0, channel: 'both' }]);
  const mouseYRef = useRef(0.5);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || paused) return;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phaseRef.current += dt * 2.2;

      pulsesRef.current = pulsesRef.current
        .map((p) => ({ ...p, pos: p.pos + dt * 0.42 }))
        .filter((p) => p.pos <= 1.25);

      setFrame((f) => (f + 1) % 10000);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  const injectBurst = (channel: 'both' | 'a' | 'b' = 'both') => {
    pulsesRef.current = [
      ...pulsesRef.current.slice(-4),
      { pos: 0.02, strength: 1.15, channel },
    ];
    setBurstCount((c) => c + 1);
    setFrame((f) => f + 1);
  };

  const width = 460;
  const height = 230;
  const samples = 72;
  const tPhase = phaseRef.current;
  const tilt = (mouseYRef.current - 0.5) * 0.6;

  // Deterministic pseudo-noise for smooth organic texture
  const noiseAt = (i: number, offset: number) =>
    noisy
      ? (Math.sin(i * 1.9 + tPhase * 4.5 + offset) * 0.55 +
          Math.cos(i * 3.1 - tPhase * 3.1 + offset) * 0.45) *
        11
      : 0;

  const evalPulse = (u: number, ch: 'a' | 'b') => {
    let sum = 0;
    for (const p of pulsesRef.current) {
      if (p.channel !== 'both' && p.channel !== ch) continue;
      const d = u - p.pos;
      sum += p.strength * Math.exp(-(d * d) / 0.0045);
    }
    return sum;
  };

  const chAPoints: string[] = [];
  const chBPoints: string[] = [];
  const fusedPoints: string[] = [];

  let peakFusion = 0;

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const x = 18 + u * (width - 36);

    const pA = evalPulse(u, 'a');
    const pB = evalPulse(u - 0.035, 'b'); // slight natural temporal lag

    const baseA = Math.sin(u * 13 - tPhase) * (6 + tilt * 5) + noiseAt(i, 0.7);
    const baseB = Math.cos(u * 11 - tPhase * 1.15) * (6 - tilt * 5) + noiseAt(i, 2.4);

    const yA = 56 - pA * 28 + baseA * 0.65;
    const yB = 114 - pB * 26 + baseB * 0.65;

    // Nonlinear temporal fusion spikes strongly when BOTH channels carry a burst nearby
    const windowCoincidence = Math.min(1.6, pA * pB * 1.9 + (pA + pB) * 0.35);
    if (windowCoincidence > peakFusion) peakFusion = windowCoincidence;
    const yFused = 186 - windowCoincidence * 36 + Math.sin(u * 9 - tPhase) * 3.5;

    chAPoints.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yA.toFixed(1)}`);
    chBPoints.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yB.toFixed(1)}`);
    fusedPoints.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yFused.toFixed(1)}`);
  }

  const detected = peakFusion > 0.75;

  return (
    <div class="hero-canvas-card" data-frame={frame}>
      <div class="hero-canvas-top">
        <span class="hero-canvas-label">
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: detected ? 'var(--indigo)' : 'var(--teal)',
              display: 'inline-block',
              boxShadow: detected ? '0 0 0 4px var(--indigo-soft)' : 'none',
            }}
          />
          Interactive Toy · Multisensory Signal Fusion
        </span>
        <span class="tag indigo" style={{ fontSize: '0.7rem' }}>
          {detected ? 'Signal Detected' : 'Listening'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          cursor: 'pointer',
          borderRadius: '12px',
          background: 'var(--bg)',
          border: '1px solid var(--border)',
        }}
        role="img"
        aria-label="Interactive multisensory signal fusion animation. Click to inject a burst."
        onClick={() => injectBurst('both')}
        onMouseMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          mouseYRef.current = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        }}
      >
        {/* Subtle horizontal lanes */}
        <line x1="18" y1="56" x2={width - 18} y2="56" stroke="var(--border)" stroke-dasharray="3 4" />
        <line x1="18" y1="114" x2={width - 18} y2="114" stroke="var(--border)" stroke-dasharray="3 4" />
        <line x1="18" y1="186" x2={width - 18} y2="186" stroke="var(--border)" stroke-dasharray="3 4" />

        {/* Labels */}
        <text x="22" y="22" font-size="10.5" font-family="var(--font-mono)" fill="var(--teal)" font-weight="600">
          STREAM A · AUDIO
        </text>
        <text x="22" y="88" font-size="10.5" font-family="var(--font-mono)" fill="var(--coral)" font-weight="600">
          STREAM B · VISUAL
        </text>
        <text x="22" y="152" font-size="10.5" font-family="var(--font-mono)" fill="var(--indigo)" font-weight="600">
          FUSED REPRESENTATION · NLFw
        </text>

        {/* Streams */}
        <path d={chAPoints.join(' ')} fill="none" stroke="var(--teal)" stroke-width="2.5" stroke-linecap="round" />
        <path d={chBPoints.join(' ')} fill="none" stroke="var(--coral)" stroke-width="2.5" stroke-linecap="round" />
        <path
          d={fusedPoints.join(' ')}
          fill="none"
          stroke="var(--indigo)"
          stroke-width="6.5"
          stroke-opacity="0.16"
          stroke-linecap="round"
        />
        <path d={fusedPoints.join(' ')} fill="none" stroke="var(--indigo)" stroke-width="2.8" stroke-linecap="round" />

        <text
          x={width - 20}
          y={height - 10}
          text-anchor="end"
          font-size="10"
          font-family="var(--font-mono)"
          fill="var(--muted)"
        >
          tap wave to fire burst
        </text>
      </svg>

      <div class="hero-canvas-controls">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          <button type="button" class="toy-btn" onClick={() => injectBurst('both')}>
            + Fire Burst {burstCount > 0 ? `(${burstCount})` : ''}
          </button>
          <button
            type="button"
            class="toy-btn coral-btn"
            data-active={noisy ? 'true' : 'false'}
            onClick={() => setNoisy((n) => !n)}
          >
            {noisy ? 'Noise: High' : 'Add Noise'}
          </button>
        </div>
        <button
          type="button"
          class="toy-btn"
          data-active={paused ? 'true' : 'false'}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
    </div>
  );
}
