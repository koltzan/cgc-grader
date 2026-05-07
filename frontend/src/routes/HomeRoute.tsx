import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UploadDropzone, type DropzoneError } from '../components/UploadDropzone';
import { ImagePreview } from '../components/ImagePreview';
import { PrimaryButton } from '../components/PrimaryButton';
import { SpeechBubble } from '../components/SpeechBubble';
import { ActionWord } from '../components/ActionWord';
import { ComicPanel } from '../components/ComicPanel';
import { HalftoneBg } from '../components/HalftoneBg';
import { GradeRevealOverlay } from '../components/GradeRevealOverlay';
import { GradeGrid } from '../components/GradeGrid';
import { AggregateRibbon } from '../components/AggregateRibbon';
import { useGrade } from '../hooks/useGrade';
import { useGradeQueue } from '../hooks/useGradeQueue';
import { GRADE_ERROR_COPY } from '../api/client';
import { swoosh } from '../lib/motion-presets';

type Mode = 'idle' | 'single' | 'multi';

export default function HomeRoute() {
  const [mode, setMode] = useState<Mode>('idle');
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<DropzoneError[]>([]);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [showFaq, setShowFaq] = useState(false);

  const grade = useGrade();
  const queue = useGradeQueue({ concurrency: 4 });

  const onAccept = useCallback((accepted: File[]) => {
    setErrors([]);
    setFiles(accepted);
    setMode(accepted.length === 1 ? 'single' : 'multi');
  }, []);

  const onError = useCallback((errs: DropzoneError[]) => {
    setErrors(errs);
  }, []);

  const submitSingle = useCallback(() => {
    if (files.length !== 1) return;
    grade.reset();
    grade.mutate(files[0], {
      onSuccess: () => setOverlayOpen(true),
    });
  }, [files, grade]);

  const submitMulti = useCallback(() => {
    if (files.length < 2) return;
    queue.enqueue(files);
    setFiles([]); // hand off to the queue's display
  }, [files, queue]);

  const reset = useCallback(() => {
    setMode('idle');
    setFiles([]);
    setErrors([]);
    grade.reset();
    queue.clear();
    setOverlayOpen(false);
  }, [grade, queue]);

  useEffect(() => {
    // Re-derive the visible mode when the queue empties without files queued.
    if (mode === 'multi' && queue.items.length === 0 && files.length === 0) {
      setMode('idle');
    }
  }, [mode, queue.items.length, files.length]);

  const stats = queue.stats;
  const finalized = stats.total > 0 && stats.graded + stats.failed === stats.total;

  return (
    <main className="relative min-h-full">
      <HalftoneBg
        color="ink"
        dotSize={1}
        spacing={18}
        className="absolute inset-0 opacity-30 -z-10"
      />

      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-8">
        <Hero />

        {mode === 'idle' && (
          <UploadDropzone onAccept={onAccept} onError={onError} />
        )}

        {mode === 'single' && files[0] && (
          <ComicPanel className="p-5 flex flex-col items-center gap-4">
            <h2 className="font-display text-3xl tracking-wider">READY?</h2>
            <ImagePreview file={files[0]} size="lg" onRemove={reset} />
            <PrimaryButton tone="yellow" size="lg" onClick={submitSingle} disabled={grade.isPending}>
              {grade.isPending ? 'GRADING…' : 'GRADE IT!'}
            </PrimaryButton>
            {grade.isError && (
              <SpeechBubble tone="red" tail="bottom-left" title={grade.error?.code || 'ERROR'}>
                {grade.error?.message ||
                  (grade.error?.code && GRADE_ERROR_COPY[grade.error.code]) ||
                  'Grading failed.'}
              </SpeechBubble>
            )}
          </ComicPanel>
        )}

        {mode === 'multi' && files.length > 1 && (
          <ComicPanel className="p-5 flex flex-col gap-4">
            <h2 className="font-display text-3xl tracking-wider">{files.length} READY</h2>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {files.map((f, i) => (
                <ImagePreview
                  key={f.name + i}
                  file={f}
                  size="sm"
                  onRemove={() => {
                    const next = files.filter((_, idx) => idx !== i);
                    setFiles(next);
                    if (next.length === 0) reset();
                    else if (next.length === 1) setMode('single');
                  }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <PrimaryButton tone="yellow" size="md" onClick={submitMulti}>
                GRADE THEM!
              </PrimaryButton>
              <PrimaryButton tone="paper" size="md" onClick={reset}>
                CLEAR
              </PrimaryButton>
            </div>
          </ComicPanel>
        )}

        {errors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={swoosh}
            className="flex flex-col gap-2"
          >
            {errors.map((e, i) => (
              <SpeechBubble key={i} tone="red" tail="bottom-left" title={e.code}>
                {e.message}
              </SpeechBubble>
            ))}
          </motion.div>
        )}

        {queue.items.length > 0 && (
          <section className="flex flex-col gap-4">
            <AggregateRibbon
              total={stats.total}
              graded={stats.graded}
              failed={stats.failed}
              avgScore={stats.avgScore}
              finalized={finalized}
            />
            <GradeGrid items={queue.items} onRetry={queue.retry} onRemove={queue.remove} />
            <div className="flex flex-wrap gap-3 mt-2">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const list = e.target.files ? Array.from(e.target.files) : [];
                    if (list.length) {
                      queue.enqueue(list);
                    }
                    e.target.value = '';
                  }}
                />
                <span className="inline-block panel px-4 py-2 font-display text-2xl tracking-wider hover:bg-pow-yellow">
                  + GRADE MORE
                </span>
              </label>
              <PrimaryButton tone="paper" size="md" onClick={reset}>
                CLEAR
              </PrimaryButton>
            </div>
          </section>
        )}

        <Footer showFaq={showFaq} setShowFaq={setShowFaq} />
      </div>

      <GradeRevealOverlay
        open={overlayOpen}
        result={grade.data ?? null}
        fileName={files[0]?.name}
        onClose={() => setOverlayOpen(false)}
        onGradeAgain={() => {
          setOverlayOpen(false);
          reset();
        }}
      />
    </main>
  );
}

function Hero() {
  return (
    <section className="relative">
      <ComicPanel variant="accent" className="p-6 sm:p-8 overflow-hidden">
        <HalftoneBg
          color="ink"
          dotSize={2}
          spacing={10}
          className="absolute inset-0 opacity-15"
        />
        <div className="relative flex flex-col gap-3">
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="font-display text-5xl sm:text-7xl leading-none">
              GRADE YOUR COMICS
            </h1>
            <span className="absolute -top-3 -right-3 sm:relative sm:top-0 sm:right-0 sm:ml-auto">
              <ActionWord text="BETA" tone="pink" size="sm" rotate={-12} />
            </span>
          </div>
          <p className="font-body text-base sm:text-lg max-w-xl">
            Drop scans. Get grades. <span className="font-display tracking-wider">Pow.</span>
          </p>
        </div>
      </ComicPanel>
    </section>
  );
}

function Footer({ showFaq, setShowFaq }: { showFaq: boolean; setShowFaq: (v: boolean) => void }) {
  return (
    <footer className="mt-8 flex flex-col gap-3 text-sm">
      <SpeechBubble tone="paper" tail="bottom-left" title="HOT TIP">
        PNG · JPEG · WebP · up to 10MB each · up to 25 files / 100MB per session.
      </SpeechBubble>
      <button
        onClick={() => setShowFaq(!showFaq)}
        aria-expanded={showFaq}
        className="self-start font-display text-xl underline underline-offset-4"
      >
        WHAT&apos;S A GRADE?
      </button>
      {showFaq && (
        <ComicPanel className="p-4 text-sm font-body">
          <p>
            We use a 1.0–10.0 scale inspired by the standard collector grades:
            <strong> MT (10), NM (9), VF (7–8), FN (5–6), VG (4), GD (2–3), FR/PR (1)</strong>.
            BETA: every image scores 5.0 while we train the model.
          </p>
          <p className="mt-2 text-ink/70">
            <Link to="/styleguide" className="underline">View the visual styleguide →</Link>
          </p>
        </ComicPanel>
      )}
      <p className="text-ink/60 text-xs">
        Local-only · in-memory · no accounts · {new Date().getFullYear()} · ink on paper.
      </p>
    </footer>
  );
}
