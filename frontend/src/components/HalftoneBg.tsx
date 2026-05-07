import type { CSSProperties, HTMLAttributes } from 'react';

export interface HalftoneBgProps extends HTMLAttributes<HTMLDivElement> {
  /** Tailwind color name from the locked palette. */
  color?: 'ink' | 'pow-yellow' | 'pow-red' | 'pow-blue' | 'pow-pink';
  /** Dot size in px. */
  dotSize?: number;
  /** Dot spacing in px. */
  spacing?: number;
  /** Background color behind the dots. */
  bg?: string;
}

const COLOR_HEX: Record<NonNullable<HalftoneBgProps['color']>, string> = {
  ink: '#0A0A0A',
  'pow-yellow': '#FFD93D',
  'pow-red': '#E63946',
  'pow-blue': '#1D4ED8',
  'pow-pink': '#FF6BB1',
};

export function HalftoneBg({
  color = 'ink',
  dotSize = 2,
  spacing = 12,
  bg = 'transparent',
  className = '',
  style,
  children,
  ...rest
}: HalftoneBgProps) {
  const dot = COLOR_HEX[color];
  const halftoneStyle: CSSProperties = {
    backgroundColor: bg,
    backgroundImage: `radial-gradient(circle at 1px 1px, ${dot} ${dotSize}px, transparent ${dotSize + 0.5}px)`,
    backgroundSize: `${spacing}px ${spacing}px`,
    ...style,
  };
  return (
    <div className={`relative ${className}`} style={halftoneStyle} {...rest}>
      {children}
    </div>
  );
}
