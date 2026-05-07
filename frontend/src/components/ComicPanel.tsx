import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';

export interface ComicPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Visual emphasis. `flat` removes the hard shadow. */
  variant?: 'default' | 'flat' | 'accent';
  /** Tilt the panel by N degrees for energy. */
  tilt?: number;
}

const VARIANT_CLASS: Record<NonNullable<ComicPanelProps['variant']>, string> = {
  default: 'bg-paper border-3 border-ink shadow-pow',
  flat: 'bg-paper border-3 border-ink',
  accent: 'bg-pow-yellow border-3 border-ink shadow-pow',
};

export const ComicPanel = forwardRef<HTMLDivElement, ComicPanelProps>(function ComicPanel(
  { children, variant = 'default', tilt, className = '', style, ...rest },
  ref,
) {
  const merged = `relative rounded-md ${VARIANT_CLASS[variant]} ${className}`.trim();
  const tiltStyle = tilt ? { transform: `rotate(${tilt}deg)`, ...style } : style;
  return (
    <div ref={ref} className={merged} style={tiltStyle} {...rest}>
      {children}
    </div>
  );
});
