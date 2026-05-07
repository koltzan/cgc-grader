import { motion } from 'framer-motion';
import { snap, prefersReducedMotion } from '../lib/motion-presets';

export interface GradeStampProps {
  /** Verdict text comes from the server response — never re-derived. */
  verdict: string;
  tone?: 'red' | 'blue' | 'pink' | 'yellow';
  size?: 'md' | 'lg';
  rotate?: number;
}

const TONE_BG: Record<NonNullable<GradeStampProps['tone']>, string> = {
  red: '#E63946',
  blue: '#1D4ED8',
  pink: '#FF6BB1',
  yellow: '#FFD93D',
};

const SIZE: Record<NonNullable<GradeStampProps['size']>, string> = {
  md: 'text-5xl px-5 py-2',
  lg: 'text-7xl px-7 py-3',
};

export function GradeStamp({
  verdict,
  tone = 'red',
  size = 'lg',
  rotate = -8,
}: GradeStampProps) {
  const reduce = prefersReducedMotion();
  const bg = TONE_BG[tone];
  return (
    <motion.div
      initial={reduce ? { scale: 1, rotate, opacity: 0 } : { scale: 1.6, rotate: rotate - 4, opacity: 0 }}
      animate={{ scale: 1, rotate, opacity: 1 }}
      transition={reduce ? { duration: 0.2 } : snap}
      className={[
        'inline-block font-display tracking-wider leading-none',
        'border-3 border-ink shadow-pow-lg rounded-sm',
        SIZE[size],
      ].join(' ')}
      style={{
        backgroundColor: bg,
        color: tone === 'blue' ? '#FFF8E7' : '#0A0A0A',
        WebkitTextStroke: tone === 'blue' ? '0' : '1px #0A0A0A',
      }}
    >
      {verdict}
    </motion.div>
  );
}
