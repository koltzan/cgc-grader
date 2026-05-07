import { useEffect, useState } from 'react';
import { ComicPanel } from './ComicPanel';
import { formatBytes } from '../lib/upload-limits';

export interface ImagePreviewProps {
  file: File;
  size?: 'sm' | 'md' | 'lg';
  onRemove?: () => void;
}

const SIZE: Record<NonNullable<ImagePreviewProps['size']>, string> = {
  sm: 'w-24 h-32',
  md: 'w-40 h-52',
  lg: 'w-72 h-96 md:w-80 md:h-[28rem]',
};

export function ImagePreview({ file, size = 'lg', onRemove }: ImagePreviewProps) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <ComicPanel className={`${SIZE[size]} overflow-hidden flex-none`}>
      {src && (
        <img
          src={src}
          alt={`Preview of ${file.name}`}
          className="w-full h-full object-cover"
        />
      )}
      <div className="absolute bottom-0 left-0 right-0 bg-paper border-t-3 border-ink px-2 py-1 flex items-center justify-between gap-2">
        <span className="font-body text-xs truncate" title={file.name}>
          {file.name}
        </span>
        <span className="font-display text-xs text-ink/70">{formatBytes(file.size)}</span>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${file.name}`}
          className="absolute top-1 right-1 w-7 h-7 rounded-full bg-paper border-3 border-ink font-display text-sm leading-none shadow-pow-sm hover:bg-pow-red hover:text-paper"
        >
          ×
        </button>
      )}
    </ComicPanel>
  );
}
