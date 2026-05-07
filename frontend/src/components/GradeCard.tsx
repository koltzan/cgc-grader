import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ComicPanel } from './ComicPanel';
import { ScoreDial } from './ScoreDial';
import { GradeStamp } from './GradeStamp';
import { ActionWord } from './ActionWord';
import { SpeechBubble } from './SpeechBubble';
import { cardEnter, prefersReducedMotion } from '../lib/motion-presets';
import { actionWordForSeed } from '../lib/grade-mapping';
import { GRADE_ERROR_COPY } from '../api/client';
import type { QueueItem } from '../hooks/useGradeQueue';

export interface GradeCardProps {
  item: QueueItem;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

export function GradeCard({ item, onRetry, onRemove }: GradeCardProps) {
  const [thumb, setThumb] = useState<string | null>(null);
  const reduce = prefersReducedMotion();

  useEffect(() => {
    const url = URL.createObjectURL(item.file);
    setThumb(url);
    return () => URL.revokeObjectURL(url);
  }, [item.file]);

  const seed = item.file.name + item.id;
  const action = actionWordForSeed(seed);
  const errorBorder = item.status === 'error' ? 'border-pow-red' : 'border-ink';

  return (
    <motion.section
      variants={cardEnter}
      aria-label={`Result for ${item.file.name}`}
      className="relative"
    >
      <ComicPanel
        className={`overflow-hidden p-0 border-3 ${errorBorder}`}
      >
        {/* Thumbnail header */}
        <div className="relative h-40 bg-ink/5 border-b-3 border-ink overflow-hidden">
          {thumb && (
            <img
              src={thumb}
              alt=""
              className={`w-full h-full object-cover ${
                item.status === 'queued' ? 'opacity-50' : ''
              }`}
            />
          )}
          {item.status === 'grading' && !reduce && (
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute inset-y-0 -left-1/2 w-1/2 bg-paper/30 animate-shimmer" />
            </div>
          )}
          <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-2">
            <span
              className="font-body text-xs bg-paper/90 px-2 py-0.5 border-2 border-ink rounded-sm truncate"
              title={item.file.name}
            >
              {item.file.name}
            </span>
            <button
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.file.name}`}
              className="w-7 h-7 rounded-full bg-paper border-3 border-ink font-display text-sm leading-none shadow-pow-sm hover:bg-pow-red hover:text-paper"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 min-h-[12rem] flex items-center justify-center relative">
          {item.status === 'queued' && (
            <SpeechBubble tone="paper" tail="none">
              WAITING…
            </SpeechBubble>
          )}
          {item.status === 'grading' && (
            <SpeechBubble tone="yellow" tail="none">
              ANALYZING…
            </SpeechBubble>
          )}
          {item.status === 'graded' && item.result && (
            <div className="flex flex-col items-center gap-2 w-full">
              <ScoreDial
                score={item.result.score}
                label={item.result.label}
                size={160}
                durationMs={reduce ? 0 : 600}
              />
              <div className="relative">
                <GradeStamp
                  verdict={item.result.verdict}
                  tone="red"
                  size="md"
                  rotate={-6}
                />
                <span
                  className="absolute -top-4 -right-10"
                  aria-hidden
                >
                  <ActionWord text={action} tone="yellow" size="sm" rotate={8} />
                </span>
              </div>
            </div>
          )}
          {item.status === 'error' && (
            <div className="flex flex-col items-center gap-3 w-full text-center">
              <SpeechBubble tone="red" tail="bottom-left" title={item.errorCode || 'ERROR'}>
                {item.errorMessage ||
                  (item.errorCode && GRADE_ERROR_COPY[item.errorCode]) ||
                  'Something went wrong.'}
              </SpeechBubble>
              <div className="flex gap-2">
                <button
                  onClick={() => onRetry(item.id)}
                  className="font-display text-lg bg-pow-yellow border-3 border-ink shadow-pow-sm px-3 py-1 rounded-sm hover:bg-pow-yellow/80"
                >
                  RETRY
                </button>
                <button
                  onClick={() => onRemove(item.id)}
                  className="font-display text-lg bg-paper border-3 border-ink shadow-pow-sm px-3 py-1 rounded-sm hover:bg-pow-red hover:text-paper"
                >
                  REMOVE
                </button>
              </div>
            </div>
          )}
        </div>
      </ComicPanel>
    </motion.section>
  );
}
