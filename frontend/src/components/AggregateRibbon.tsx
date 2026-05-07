import { useEffect, useRef, useState } from 'react';
import { ComicPanel } from './ComicPanel';

export interface AggregateRibbonProps {
  total: number;
  graded: number;
  failed: number;
  avgScore: number | null;
  /** When true (i.e. graded === total), force a final summary announcement. */
  finalized?: boolean;
}

const ANNOUNCE_INTERVAL_MS = 1500;

export function AggregateRibbon({
  total,
  graded,
  failed,
  avgScore,
  finalized,
}: AggregateRibbonProps) {
  const [announced, setAnnounced] = useState('');
  const lastAnnounceAt = useRef(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const now = Date.now();
    const summary =
      `${graded} of ${total} graded` +
      (failed ? `, ${failed} failed` : '') +
      (avgScore !== null ? `, average ${avgScore.toFixed(1)}` : '');

    const elapsed = now - lastAnnounceAt.current;
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    if (elapsed >= ANNOUNCE_INTERVAL_MS || finalized) {
      setAnnounced(summary);
      lastAnnounceAt.current = now;
    } else {
      timer.current = window.setTimeout(() => {
        setAnnounced(summary);
        lastAnnounceAt.current = Date.now();
      }, ANNOUNCE_INTERVAL_MS - elapsed);
    }
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [total, graded, failed, avgScore, finalized]);

  return (
    <ComicPanel variant="accent" className="px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1">
      <span className="font-display text-2xl tracking-wider">
        {graded} / {total} GRADED
      </span>
      <span className="font-body text-sm text-ink/80">
        {failed > 0 ? `· ${failed} failed` : '· 0 failed'}
      </span>
      <span className="font-body text-sm text-ink/80">
        {avgScore !== null ? `· avg ${avgScore.toFixed(1)}` : '· avg —'}
      </span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announced}
      </span>
    </ComicPanel>
  );
}
