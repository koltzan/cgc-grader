import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, type RenderHookOptions } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createElement } from 'react';

export function makeFile(name = 'comic.jpg', size = 1024, type = 'image/jpeg'): File {
  const buf = new Uint8Array(size);
  return new File([buf], name, { type });
}

export function renderHookWithQuery<TResult, TProps>(
  hook: (initialProps: TProps) => TResult,
  options?: Omit<RenderHookOptions<TProps>, 'wrapper'>,
) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
  return renderHook(hook, { wrapper, ...options });
}
