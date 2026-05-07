import { useCallback, useMemo } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload } from 'lucide-react';
import {
  ACCEPT_MAP,
  PER_FILE_MAX_BYTES,
  SESSION_MAX_BYTES,
  SESSION_MAX_FILES,
  isAllowedMime,
  formatBytes,
} from '../lib/upload-limits';
import { snap, swoosh } from '../lib/motion-presets';

export type DropzoneError =
  | { code: 'UNSUPPORTED_TYPE'; message: string }
  | { code: 'FILE_TOO_LARGE'; message: string }
  | { code: 'SESSION_FILE_CAP'; message: string }
  | { code: 'SESSION_BYTE_CAP'; message: string };

export interface UploadDropzoneProps {
  onAccept: (files: File[]) => void;
  onError: (errors: DropzoneError[]) => void;
  disabled?: boolean;
}

export function UploadDropzone({ onAccept, onError, disabled = false }: UploadDropzoneProps) {
  const accept = useMemo(() => ACCEPT_MAP, []);

  const onDrop = useCallback(
    (accepted: File[], rejections: FileRejection[]) => {
      const errors: DropzoneError[] = [];

      // Map react-dropzone rejection reasons to our error codes (mirror BE)
      for (const r of rejections) {
        for (const e of r.errors) {
          if (e.code === 'file-invalid-type' || !isAllowedMime(r.file.type)) {
            errors.push({
              code: 'UNSUPPORTED_TYPE',
              message: `${r.file.name}: JPEG, PNG, or WebP only.`,
            });
          } else if (e.code === 'file-too-large') {
            errors.push({
              code: 'FILE_TOO_LARGE',
              message: `${r.file.name}: over the 10MB cap.`,
            });
          } else {
            errors.push({
              code: 'UNSUPPORTED_TYPE',
              message: `${r.file.name}: ${e.message}`,
            });
          }
        }
      }

      // Session caps (file count + total bytes), enforced at drop time
      let kept: File[] = [...accepted];
      if (kept.length > SESSION_MAX_FILES) {
        errors.push({
          code: 'SESSION_FILE_CAP',
          message: `Up to ${SESSION_MAX_FILES} files per session — keeping the first ${SESSION_MAX_FILES}.`,
        });
        kept = kept.slice(0, SESSION_MAX_FILES);
      }
      const total = kept.reduce((s, f) => s + f.size, 0);
      if (total > SESSION_MAX_BYTES) {
        errors.push({
          code: 'SESSION_BYTE_CAP',
          message: `Up to ${formatBytes(SESSION_MAX_BYTES)} per session — drop a smaller batch.`,
        });
        // Trim from the end until under cap
        let running = 0;
        const trimmed: File[] = [];
        for (const f of kept) {
          if (running + f.size > SESSION_MAX_BYTES) break;
          running += f.size;
          trimmed.push(f);
        }
        kept = trimmed;
      }

      if (errors.length) onError(errors);
      if (kept.length) onAccept(kept);
    },
    [onAccept, onError],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxSize: PER_FILE_MAX_BYTES,
    multiple: true,
    disabled,
  });

  const stateClass = (() => {
    if (disabled) return 'opacity-60';
    if (isDragReject) return 'bg-pow-red/20 border-pow-red';
    if (isDragActive) return 'bg-pow-yellow';
    return 'bg-paper hover:bg-pow-yellow/40';
  })();

  return (
    <motion.div
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.99 }}
      transition={snap}
      {...getRootProps({
        role: 'button',
        'aria-label': 'Upload comic images',
        'aria-disabled': disabled,
        className: [
          'relative w-full rounded-md border-3 border-dashed border-ink shadow-pow',
          'p-8 sm:p-12 text-center cursor-pointer transition-colors select-none',
          stateClass,
        ].join(' '),
      })}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-3">
        <Upload aria-hidden className="w-10 h-10 stroke-[2.5]" />
        <h2 className="font-display text-4xl sm:text-5xl tracking-wider">
          {isDragActive ? '+ DROP IT!' : '+ DROP IMAGES'}
        </h2>
        <p className="font-body text-sm sm:text-base text-ink/70 max-w-md">
          PNG · JPEG · WebP · up to {formatBytes(PER_FILE_MAX_BYTES)} each ·
          up to {SESSION_MAX_FILES} files / {formatBytes(SESSION_MAX_BYTES)} per session
        </p>
      </div>
      {isDragActive && (
        <motion.span
          aria-hidden
          initial={{ scale: 0.4, rotate: -10, opacity: 0 }}
          animate={{ scale: 1, rotate: -10, opacity: 1 }}
          transition={swoosh}
          className="absolute -top-3 -right-3 inline-block bg-pow-pink border-3 border-ink shadow-pow font-display text-2xl px-3 py-1"
        >
          POW!
        </motion.span>
      )}
    </motion.div>
  );
}
