import { motion } from 'framer-motion';
import { GradeCard } from './GradeCard';
import { gridContainer, prefersReducedMotion } from '../lib/motion-presets';
import type { QueueItem } from '../hooks/useGradeQueue';

export interface GradeGridProps {
  items: QueueItem[];
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

export function GradeGrid({ items, onRetry, onRemove }: GradeGridProps) {
  const reduce = prefersReducedMotion();
  return (
    <motion.div
      role="list"
      aria-label="Grading results"
      variants={reduce ? undefined : gridContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
    >
      {items.map((item) => (
        <div role="listitem" key={item.id}>
          <GradeCard item={item} onRetry={onRetry} onRemove={onRemove} />
        </div>
      ))}
    </motion.div>
  );
}
