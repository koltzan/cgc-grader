import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  gradeImage,
  type GradeApiError,
  type GradeResponse,
  type GradeErrorCode,
} from '../api/client';

export type QueueStatus = 'queued' | 'grading' | 'graded' | 'error';

export interface QueueItem {
  id: string;
  file: File;
  status: QueueStatus;
  result?: GradeResponse;
  errorCode?: GradeErrorCode;
  errorMessage?: string;
}

export interface UseGradeQueueOptions {
  /** Max concurrent in-flight grades. Plan locks this at 4. */
  concurrency?: number;
}

let _idCounter = 0;
const newId = () => `q_${Date.now().toString(36)}_${(_idCounter++).toString(36)}`;

export interface UseGradeQueueApi {
  items: QueueItem[];
  enqueue: (files: File[]) => string[];
  retry: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** Number of items in `grading` state. */
  inFlight: number;
  /** Server-known totals, useful for the AggregateRibbon. */
  stats: { total: number; graded: number; failed: number; avgScore: number | null };
}

export function useGradeQueue(opts: UseGradeQueueOptions = {}): UseGradeQueueApi {
  const concurrency = opts.concurrency ?? 4;
  const [items, setItems] = useState<QueueItem[]>([]);
  const itemsRef = useRef<QueueItem[]>([]);
  itemsRef.current = items;

  const aborters = useRef<Map<string, AbortController>>(new Map());

  const setItem = useCallback((id: string, patch: Partial<QueueItem>) => {
    setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);

  const tick = useCallback(() => {
    const cur = itemsRef.current;
    const inFlight = cur.filter((i) => i.status === 'grading').length;
    let slots = concurrency - inFlight;
    if (slots <= 0) return;

    for (const item of cur) {
      if (slots <= 0) break;
      if (item.status !== 'queued') continue;

      slots--;
      const ac = new AbortController();
      aborters.current.set(item.id, ac);
      // Optimistically move to grading
      setItem(item.id, { status: 'grading' });

      void (async () => {
        try {
          const res = await gradeImage(item.file, ac.signal);
          aborters.current.delete(item.id);
          setItem(item.id, { status: 'graded', result: res });
        } catch (err) {
          aborters.current.delete(item.id);
          if ((err as Error).name === 'AbortError') return; // removed
          const e = err as GradeApiError;
          setItem(item.id, {
            status: 'error',
            errorCode: e.code,
            errorMessage: e.message,
          });
        } finally {
          // Re-evaluate the queue once any slot frees up
          queueMicrotask(() => tick());
        }
      })();
    }
  }, [concurrency, setItem]);

  // Drive the queue whenever items change
  useEffect(() => {
    tick();
  }, [items, tick]);

  // Cancel everything on unmount
  useEffect(() => {
    return () => {
      aborters.current.forEach((ac) => ac.abort());
      aborters.current.clear();
    };
  }, []);

  const enqueue = useCallback((files: File[]) => {
    const fresh: QueueItem[] = files.map((f) => ({
      id: newId(),
      file: f,
      status: 'queued',
    }));
    setItems((cur) => [...cur, ...fresh]);
    return fresh.map((i) => i.id);
  }, []);

  const retry = useCallback(
    (id: string) => {
      setItem(id, { status: 'queued', errorCode: undefined, errorMessage: undefined });
    },
    [setItem],
  );

  const remove = useCallback((id: string) => {
    aborters.current.get(id)?.abort();
    aborters.current.delete(id);
    setItems((cur) => cur.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => {
    aborters.current.forEach((ac) => ac.abort());
    aborters.current.clear();
    setItems([]);
  }, []);

  const stats = useMemo(() => {
    const graded = items.filter((i) => i.status === 'graded');
    const failed = items.filter((i) => i.status === 'error').length;
    const avgScore =
      graded.length === 0
        ? null
        : graded.reduce((s, i) => s + (i.result?.score ?? 0), 0) / graded.length;
    return { total: items.length, graded: graded.length, failed, avgScore };
  }, [items]);

  const inFlight = useMemo(
    () => items.filter((i) => i.status === 'grading').length,
    [items],
  );

  return { items, enqueue, retry, remove, clear, inFlight, stats };
}
