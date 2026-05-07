import type { Transition, Variants } from 'framer-motion';

export const snap: Transition = {
  type: 'spring',
  stiffness: 600,
  damping: 18,
};

export const swoosh: Transition = {
  duration: 0.3,
  ease: [0.22, 1, 0.36, 1],
};

export const pop: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 12,
};

export const stagger: Transition = {
  delayChildren: 0.12,
  staggerChildren: 0.12,
};

export const cardEnter: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: swoosh },
};

export const gridContainer: Variants = {
  hidden: {},
  visible: { transition: stagger },
};

/**
 * SSR-safe reduced-motion check. Falls back to false in non-browser env.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
