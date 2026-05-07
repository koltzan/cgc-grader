import { motion } from 'framer-motion';
import type { CSSProperties } from 'react';
import { pop, prefersReducedMotion } from '../lib/motion-presets';

export interface ActionWordProps {
  text: string;
  tone?: 'yellow' | 'red' | 'blue' | 'pink';
  /** Rotation in degrees. */
  rotate?: number;
  /** Size of the word in CSS units. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  style?: CSSProperties;
}

const TONE: Record<NonNullable<ActionWordProps['tone']>, { bg: string; ring: string }> = {
  yellow: { bg: '#FFD93D', ring: '#0A0A0A' },
  red: { bg: '#E63946', ring: '#0A0A0A' },
  blue: { bg: '#1D4ED8', ring: '#FFF8E7' },
  pink: { bg: '#FF6BB1', ring: '#0A0A0A' },
};

const SIZE: Record<NonNullable<ActionWordProps['size']>, string> = {
  sm: 'text-3xl px-2 py-0.5',
  md: 'text-5xl px-3 py-1',
  lg: 'text-7xl px-4 py-1.5',
  xl: 'text-8xl px-5 py-2',
};

export function ActionWord({
  text,
  tone = 'yellow',
  rotate = -6,
  size = 'lg',
  className = '',
  style,
}: ActionWordProps) {
  const { bg } = TONE[tone];
  const reduce = prefersReducedMotion();
  return (
    <motion.span
      role="img"
      aria-label={text}
      initial={reduce ? { scale: 1, rotate } : { scale: 0.4, rotate: rotate - 12, opacity: 0 }}
      animate={{ scale: 1, rotate, opacity: 1 }}
      transition={reduce ? { duration: 0.2 } : pop}
      className={[
        'inline-block font-display tracking-wider leading-none',
        'border-3 border-ink shadow-pow rounded-sm',
        'whitespace-nowrap',
        SIZE[size],
        className,
      ].join(' ')}
      style={{
        backgroundColor: bg,
        color: tone === 'blue' ? '#FFF8E7' : '#0A0A0A',
        WebkitTextStroke: tone === 'blue' ? '0' : '1px #0A0A0A',
        ...style,
      }}
    >
      {text}
    </motion.span>
  );
}
