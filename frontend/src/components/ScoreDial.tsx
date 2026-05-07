import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion-presets';

export interface ScoreDialProps {
  /** Server-provided final score. The dial only animates the number. */
  score: number;
  /** Server-provided label, e.g. "FN 5.0". Display only — never re-derived. */
  label: string;
  /** Animation duration in ms. */
  durationMs?: number;
  /** Diameter in px. */
  size?: number;
  /** Trigger to start the animation; defaults to true on mount. */
  active?: boolean;
}

const MAX = 10;

export function ScoreDial({
  score,
  label,
  durationMs = 800,
  size = 240,
  active = true,
}: ScoreDialProps) {
  const reduce = prefersReducedMotion();
  const [display, setDisplay] = useState(reduce ? score : 0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;
    if (reduce) {
      setDisplay(score);
      return;
    }

    setDisplay(0);
    startRef.current = null;

    const tick = (ts: number) => {
      if (startRef.current === null) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const t = Math.min(1, elapsed / durationMs);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(score * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [score, durationMs, active, reduce]);

  // Half-circle arc filling left-to-right as score climbs
  const radius = size / 2;
  const stroke = 14;
  const inner = radius - stroke;
  const ratio = Math.min(1, Math.max(0, display / MAX));
  // Draw arc from 180° (left) to 0° (right) at progress ratio
  const angle = Math.PI * (1 - ratio); // π → 0
  const x = radius + inner * Math.cos(angle);
  const y = radius - inner * Math.sin(angle);
  const largeArc = ratio > 0.5 ? 1 : 0;
  const arcPath = `M ${stroke / 2 + 0} ${radius} A ${inner} ${inner} 0 ${largeArc} 1 ${x} ${y}`;

  return (
    <div
      className="relative inline-flex flex-col items-center"
      style={{ width: size, height: size * 0.78 }}
    >
      <span className="sr-only">Grade: {label}</span>
      <svg
        aria-hidden="true"
        width={size}
        height={size * 0.78}
        viewBox={`0 0 ${size} ${size * 0.78}`}
      >
        <defs>
          <pattern id="dial-halftone" patternUnits="userSpaceOnUse" width="6" height="6">
            <rect width="6" height="6" fill="#FFD93D" />
            <circle cx="2" cy="2" r="1.2" fill="#0A0A0A" />
          </pattern>
        </defs>
        {/* Track */}
        <path
          d={`M ${stroke / 2} ${radius} A ${inner} ${inner} 0 1 1 ${size - stroke / 2} ${radius}`}
          fill="none"
          stroke="#0A0A0A"
          strokeOpacity="0.15"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        {/* Halftone fill arc */}
        <path
          d={arcPath}
          fill="none"
          stroke="url(#dial-halftone)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        {/* Hard ink outline */}
        <path
          d={`M ${stroke / 2} ${radius} A ${inner} ${inner} 0 1 1 ${size - stroke / 2} ${radius}`}
          fill="none"
          stroke="#0A0A0A"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>
      <div
        className="absolute inset-x-0 bottom-0 flex flex-col items-center"
        aria-hidden="true"
      >
        <span
          className="font-display tracking-wider"
          style={{ fontSize: size * 0.34, lineHeight: 1, color: '#0A0A0A' }}
        >
          {display.toFixed(1)}
        </span>
        <span
          className="font-display tracking-widest"
          style={{ fontSize: size * 0.11, color: '#0A0A0A', letterSpacing: '0.18em' }}
        >
          {label.split(' ')[0] /* grade letters from server label */}
        </span>
      </div>
    </div>
  );
}
