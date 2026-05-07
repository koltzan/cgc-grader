import { describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { waitFor } from '@testing-library/react';
import { useGrade } from './useGrade';
import { server } from '../test/msw-server';
import { makeFile, renderHookWithQuery } from '../test/helpers';
import { API_BASE_URL } from '../api/client';

describe('useGrade', () => {
  it('200 → success state with server-provided grade fields', async () => {
    server.use(
      http.post(`${API_BASE_URL}/api/grade`, () =>
        HttpResponse.json({
          score: 5.0,
          grade: 'FN',
          label: 'FN 5.0',
          verdict: 'FINE',
          details: { modelVersion: 'stub-v0', stub: true, processedAt: 'now' },
        }),
      ),
    );

    const { result } = renderHookWithQuery(() => useGrade());
    result.current.mutate(makeFile());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.score).toBe(5.0);
    expect(result.current.data?.label).toBe('FN 5.0');
    expect(result.current.data?.verdict).toBe('FINE');
  });

  it('4xx with structured error envelope surfaces error code', async () => {
    server.use(
      http.post(`${API_BASE_URL}/api/grade`, () =>
        HttpResponse.json(
          { error: { code: 'FILE_TOO_LARGE', message: 'too big' } },
          { status: 413 },
        ),
      ),
    );

    const { result } = renderHookWithQuery(() => useGrade());
    result.current.mutate(makeFile());

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.code).toBe('FILE_TOO_LARGE');
    expect(result.current.error?.status).toBe(413);
  });

  it('5xx surfaces a SERVER_ERROR code', async () => {
    server.use(
      http.post(`${API_BASE_URL}/api/grade`, () =>
        HttpResponse.text('boom', { status: 500 }),
      ),
    );

    const { result } = renderHookWithQuery(() => useGrade());
    result.current.mutate(makeFile());

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.code).toBe('SERVER_ERROR');
    expect(result.current.error?.status).toBe(500);
  });
});
