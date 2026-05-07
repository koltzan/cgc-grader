import { describe, expect, it } from 'vitest';
import { http, HttpResponse, delay } from 'msw';
import { act, waitFor } from '@testing-library/react';
import { useGradeQueue } from './useGradeQueue';
import { server } from '../test/msw-server';
import { makeFile, renderHookWithQuery } from '../test/helpers';
import { API_BASE_URL } from '../api/client';

const successBody = (score = 5.0) => ({
  score,
  grade: 'FN',
  label: `FN ${score.toFixed(1)}`,
  verdict: 'FINE',
  details: { modelVersion: 'stub-v0', stub: true, processedAt: 'now' },
});

describe('useGradeQueue', () => {
  it('caps in-flight grades at 4 even when more are enqueued', async () => {
    let inFlight = 0;
    let peakInFlight = 0;

    server.use(
      http.post(`${API_BASE_URL}/api/grade`, async () => {
        inFlight++;
        peakInFlight = Math.max(peakInFlight, inFlight);
        await delay(80);
        inFlight--;
        return HttpResponse.json(successBody());
      }),
    );

    const { result } = renderHookWithQuery(() => useGradeQueue({ concurrency: 4 }));

    act(() => {
      result.current.enqueue(
        Array.from({ length: 10 }, (_, i) => makeFile(`f${i}.jpg`, 256)),
      );
    });

    await waitFor(
      () => expect(result.current.stats.graded).toBe(10),
      { timeout: 5_000 },
    );
    expect(peakInFlight).toBeLessThanOrEqual(4);
    expect(peakInFlight).toBeGreaterThanOrEqual(2); // sanity: queue actually parallelized
    expect(result.current.stats.failed).toBe(0);
  });

  it('a failed item does not block sibling items', async () => {
    server.use(
      http.post(`${API_BASE_URL}/api/grade`, async ({ request }) => {
        const body = await request.text();
        const isBad = body.includes('filename="bad.jpg"');
        await delay(20);
        if (isBad) {
          return HttpResponse.json(
            { error: { code: 'DECODE_FAILED', message: 'corrupt' } },
            { status: 400 },
          );
        }
        return HttpResponse.json(successBody());
      }),
    );

    const { result } = renderHookWithQuery(() => useGradeQueue({ concurrency: 4 }));
    act(() => {
      result.current.enqueue([
        makeFile('a.jpg'),
        makeFile('bad.jpg'),
        makeFile('c.jpg'),
        makeFile('d.jpg'),
      ]);
    });

    await waitFor(
      () => expect(result.current.stats.graded + result.current.stats.failed).toBe(4),
      { timeout: 3_000 },
    );
    expect(result.current.stats.graded).toBe(3);
    expect(result.current.stats.failed).toBe(1);
    const bad = result.current.items.find((i) => i.file.name === 'bad.jpg');
    expect(bad?.status).toBe('error');
    expect(bad?.errorCode).toBe('DECODE_FAILED');
  });

  it('retry transitions error → queued and re-attempts', async () => {
    let attempts = 0;
    server.use(
      http.post(`${API_BASE_URL}/api/grade`, async () => {
        attempts++;
        if (attempts === 1) {
          return HttpResponse.json(
            { error: { code: 'DECODE_FAILED', message: 'bad' } },
            { status: 400 },
          );
        }
        return HttpResponse.json(successBody());
      }),
    );

    const { result } = renderHookWithQuery(() => useGradeQueue({ concurrency: 4 }));
    act(() => {
      result.current.enqueue([makeFile('only.jpg')]);
    });

    await waitFor(() => expect(result.current.stats.failed).toBe(1));
    const id = result.current.items[0].id;
    act(() => result.current.retry(id));

    await waitFor(() => expect(result.current.stats.graded).toBe(1));
    expect(attempts).toBe(2);
  });
});
