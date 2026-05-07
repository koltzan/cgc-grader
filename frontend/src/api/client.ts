export interface GradeDetails {
  modelVersion: string;
  stub: boolean;
  processedAt: string;
}

export interface GradeResponse {
  score: number;
  grade: string;
  label: string;
  verdict: string;
  details: GradeDetails;
}

export type GradeErrorCode =
  | 'MISSING_IMAGE'
  | 'UNSUPPORTED_TYPE'
  | 'FILE_TOO_LARGE'
  | 'DECODE_FAILED'
  | 'NETWORK'
  | 'SERVER_ERROR';

export interface GradeErrorBody {
  error: { code: GradeErrorCode; message: string };
}

export class GradeApiError extends Error {
  code: GradeErrorCode;
  status: number;
  constructor(code: GradeErrorCode, message: string, status: number) {
    super(message);
    this.name = 'GradeApiError';
    this.code = code;
    this.status = status;
  }
}

interface ImportMetaWithEnv {
  env?: { VITE_API_BASE_URL?: string };
}

export const API_BASE_URL = ((): string => {
  const meta = import.meta as unknown as ImportMetaWithEnv;
  const fromEnv = meta.env?.VITE_API_BASE_URL;
  return (fromEnv && fromEnv.trim()) || 'http://localhost:8000';
})();

export async function gradeImage(file: File, signal?: AbortSignal): Promise<GradeResponse> {
  const form = new FormData();
  form.append('image', file);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/grade`, {
      method: 'POST',
      body: form,
      signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new GradeApiError('NETWORK', 'Could not reach the grading service.', 0);
  }

  if (res.ok) {
    return (await res.json()) as GradeResponse;
  }

  let body: GradeErrorBody | null = null;
  try {
    body = (await res.json()) as GradeErrorBody;
  } catch {
    /* fall through to generic */
  }

  if (body?.error?.code) {
    throw new GradeApiError(body.error.code, body.error.message, res.status);
  }
  throw new GradeApiError(
    res.status >= 500 ? 'SERVER_ERROR' : 'NETWORK',
    `Grading failed (${res.status})`,
    res.status,
  );
}

export const GRADE_ERROR_COPY: Record<GradeErrorCode, string> = {
  MISSING_IMAGE: 'No image attached. Try dropping the file again.',
  UNSUPPORTED_TYPE: 'JPEG, PNG, and WebP only.',
  FILE_TOO_LARGE: 'That file is over the 10MB cap.',
  DECODE_FAILED: 'We couldn’t read that image. Try re-saving it.',
  NETWORK: 'Couldn’t reach the grading service. Is it running?',
  SERVER_ERROR: 'Something blew up server-side. Try again in a sec.',
};
