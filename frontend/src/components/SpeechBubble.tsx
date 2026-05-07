import type { HTMLAttributes, ReactNode } from 'react';

export interface SpeechBubbleProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tone?: 'paper' | 'yellow' | 'red' | 'blue' | 'pink';
  /** Direction the tail points. */
  tail?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'none';
  /** Optional small label rendered above the body, in display font. */
  title?: string;
}

const TONE: Record<NonNullable<SpeechBubbleProps['tone']>, string> = {
  paper: 'bg-paper text-ink',
  yellow: 'bg-pow-yellow text-ink',
  red: 'bg-pow-red text-paper',
  blue: 'bg-pow-blue text-paper',
  pink: 'bg-pow-pink text-ink',
};

const TAIL_BORDER_COLOR_VAR: Record<NonNullable<SpeechBubbleProps['tone']>, string> = {
  paper: '#FFF8E7',
  yellow: '#FFD93D',
  red: '#E63946',
  blue: '#1D4ED8',
  pink: '#FF6BB1',
};

export function SpeechBubble({
  children,
  tone = 'paper',
  tail = 'bottom-left',
  title,
  className = '',
  ...rest
}: SpeechBubbleProps) {
  const fill = TAIL_BORDER_COLOR_VAR[tone];
  return (
    <div
      className={['relative inline-block panel-flat shadow-pow px-4 py-3', TONE[tone], className].join(
        ' ',
      )}
      {...rest}
    >
      {title && <div className="font-display text-lg leading-none mb-1">{title}</div>}
      <div className="font-body text-base leading-snug">{children}</div>
      {tail !== 'none' && (
        <SpeechTail tail={tail} fill={fill} />
      )}
    </div>
  );
}

function SpeechTail({
  tail,
  fill,
}: {
  tail: Exclude<SpeechBubbleProps['tail'], 'none' | undefined>;
  fill: string;
}) {
  const positions: Record<typeof tail, string> = {
    'bottom-left': 'left-6 -bottom-3',
    'bottom-right': 'right-6 -bottom-3',
    'top-left': 'left-6 -top-3 rotate-180',
    'top-right': 'right-6 -top-3 rotate-180',
  };
  return (
    <svg
      aria-hidden="true"
      className={`absolute ${positions[tail]} h-3 w-5`}
      viewBox="0 0 20 12"
      preserveAspectRatio="none"
    >
      <polygon points="0,0 20,0 4,12" fill={fill} stroke="#0A0A0A" strokeWidth="2" />
    </svg>
  );
}
