/**
 * Client-side upload caps mirror the backend so users see fast, friendly errors.
 * Backend is authoritative — it will re-validate every request.
 */

export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AllowedMime = (typeof ALLOWED_MIME_TYPES)[number];

export const PER_FILE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const SESSION_MAX_FILES = 25;
export const SESSION_MAX_BYTES = 100 * 1024 * 1024; // 100 MB

export const ACCEPT_MAP: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

export function isAllowedMime(type: string): type is AllowedMime {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(type);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
