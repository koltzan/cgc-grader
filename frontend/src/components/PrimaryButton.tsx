import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { snap } from '../lib/motion-presets';

export interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'yellow' | 'blue' | 'pink' | 'paper';
  size?: 'sm' | 'md' | 'lg';
}

const TONE: Record<NonNullable<PrimaryButtonProps['tone']>, string> = {
  yellow: 'bg-pow-yellow hover:bg-pow-yellow/90 active:bg-pow-yellow',
  blue: 'bg-pow-blue text-paper hover:bg-pow-blue/90 active:bg-pow-blue',
  pink: 'bg-pow-pink hover:bg-pow-pink/90 active:bg-pow-pink',
  paper: 'bg-paper hover:bg-pow-yellow active:bg-pow-yellow',
};

const SIZE: Record<NonNullable<PrimaryButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-lg',
  md: 'px-5 py-2.5 text-2xl',
  lg: 'px-7 py-3.5 text-3xl',
};

export const PrimaryButton = forwardRef<HTMLButtonElement, PrimaryButtonProps>(
  function PrimaryButton({ tone = 'yellow', size = 'md', className = '', children, ...rest }, ref) {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.94, y: 2, x: 2 }}
        whileHover={{ y: -1, x: -1 }}
        transition={snap}
        className={[
          'font-display tracking-wider rounded-md border-3 border-ink shadow-pow',
          'select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-pow-sm',
          'transition-colors',
          TONE[tone],
          SIZE[size],
          className,
        ].join(' ')}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        {children}
      </motion.button>
    );
  },
);
