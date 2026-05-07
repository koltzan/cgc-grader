import { useMutation } from '@tanstack/react-query';
import { gradeImage, type GradeResponse, type GradeApiError } from '../api/client';

export interface UseGradeOptions {
  onSuccess?: (data: GradeResponse, file: File) => void;
  onError?: (error: GradeApiError, file: File) => void;
}

export function useGrade(opts: UseGradeOptions = {}) {
  return useMutation<GradeResponse, GradeApiError, File>({
    mutationKey: ['grade'],
    mutationFn: (file) => gradeImage(file),
    onSuccess: (data, file) => opts.onSuccess?.(data, file),
    onError: (err, file) => opts.onError?.(err as GradeApiError, file),
  });
}
