import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { swoosh, prefersReducedMotion } from '../lib/motion-presets';
import { ScoreDial } from './ScoreDial';
import { GradeStamp } from './GradeStamp';
import { ActionWord } from './ActionWord';
import { SpeechBubble } from './SpeechBubble';
import { PrimaryButton } from './PrimaryButton';
import { HalftoneBg } from './HalftoneBg';
import type { GradeResponse } from '../api/client';
import { actionWordForSeed } from '../lib/grade-mapping';

export interface GradeRevealOverlayProps {
  open: boolean;
  result: GradeResponse | null;
  fileName?: string;
  onClose: () => void;
  onGradeAgain: () => void;
}

const CONFETTI_COLORS = ['#FFD93D', '#E63946', '#1D4ED8', '#FF6BB1'];

export function GradeRevealOverlay({
  open,
  result,
  fileName,
  onClose,
  onGradeAgain,
}: GradeRevealOverlayProps) {
  const reduce = prefersReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  // Esc-to-close + simple focus trap
  useEffect(() => {
    if (!open) return;
    lastFocused.current = (document.activeElement as HTMLElement) ?? null;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKey);

    // Focus the dialog after mount
    const t = setTimeout(() => {
      dialogRef.current?.focus();
    }, 0);

    return () => {
      document.removeEventListener('keydown', handleKey);
      clearTimeout(t);
      lastFocused.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open || !result) return null;

  // Timeline (ms): backdrop 0, white-flash 300, dial 400, stamp 1200, confetti 1700, ctas 2400.
  const T = reduce ? { dial: 0, stamp: 0, confetti: 0, ctas: 0.2 } : {
    dial: 0.4,
    stamp: 1.2,
    confetti: 1.7,
    ctas: 2.4,
  };

  const seed = fileName || result.label;
  const action = actionWordForSeed(seed);

  return (
    <AnimatePresence>
      <motion.div
        role="presentation"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 60 }}
        transition={swoosh}
      >
        {/* Dimmed backdrop */}
        <motion.button
          aria-label="Close grade reveal"
          onClick={onClose}
          className="absolute inset-0 bg-ink/60 cursor-pointer"
          tabIndex={-1}
        />

        {/* White flash */}
        {!reduce && (
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-paper pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.4, times: [0, 0.4, 1] }}
          />
        )}

        {/* Dialog panel */}
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="grade-reveal-verdict"
          className="relative panel bg-paper w-full max-w-[720px] p-6 sm:p-10 overflow-hidden"
        >
          <HalftoneBg
            color="pow-yellow"
            dotSize={3}
            spacing={14}
            className="absolute inset-0 opacity-30 pointer-events-none"
          />
          <div className="relative flex flex-col items-center gap-4">
            <SpeechBubble tone="paper" tail="bottom-right" title="THE VERDICT IS IN…">
              <span aria-live="polite">
                {fileName ? `For ${fileName}` : 'Your comic.'}
              </span>
            </SpeechBubble>

            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: T.dial, duration: reduce ? 0.2 : 0.2 }}
            >
              <ScoreDial
                score={result.score}
                label={result.label}
                size={260}
                durationMs={reduce ? 0 : 800}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: T.stamp, duration: 0.001 }}
              className="relative"
            >
              <GradeStamp verdict={result.verdict} tone="red" size="lg" rotate={-8} />
              <span id="grade-reveal-verdict" className="sr-only">
                Grade {result.label}, {result.verdict}
              </span>
              {!reduce && (
                <motion.span
                  className="absolute -top-8 -right-12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: T.stamp + 0.2 }}
                >
                  <ActionWord text={action} tone="yellow" size="md" rotate={10} />
                </motion.span>
              )}
            </motion.div>

            {!reduce && <ConfettiBurst delay={T.confetti} />}

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: T.ctas, duration: reduce ? 0.2 : 0.3 }}
              className="flex flex-wrap items-center justify-center gap-3 mt-2"
            >
              <PrimaryButton tone="yellow" size="md" onClick={onGradeAgain}>
                GRADE AGAIN
              </PrimaryButton>
              <PrimaryButton
                tone="paper"
                size="md"
                onClick={() => alert('SHARE: Coming soon!')}
              >
                SHARE
              </PrimaryButton>
              <button
                onClick={onClose}
                className="font-display text-lg underline underline-offset-4"
              >
                CLOSE
              </button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function ConfettiBurst({ delay }: { delay: number }) {
  // 24 SVG dots flying outward from center and fading.
  const dots = Array.from({ length: 24 }, (_, i) => i);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      {dots.map((i) => {
        const angle = (i / 24) * Math.PI * 2;
        const radius = 220;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x, y, opacity: [0, 1, 0], scale: [0.4, 1, 0.6] }}
            transition={{ delay, duration: 0.7, ease: 'easeOut' }}
            className="absolute w-3 h-3 rounded-full border-2 border-ink"
            style={{ backgroundColor: color }}
          />
        );
      })}
    </div>
  );
}
