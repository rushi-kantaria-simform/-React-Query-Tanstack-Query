import { cache } from 'react';
import { QueryClient } from '@tanstack/react-query';

/**
 * QueryClient for Server Components.
 *
 * `cache()` gives every incoming request its own client (shared only within
 * that one request's render tree). A module-level singleton here would be a
 * serious bug: the server handles many users, and user A's prefetched claims
 * would sit in the same cache that renders user B's page.
 *
 * Kept separate from lib/queryClient.js because the browser client imports
 * antd's `message` for its toasts, which has no business in server code.
 */
export const getServerQueryClient = cache(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          // Match the browser default. Dehydrated data keeps its original
          // fetch time, so with staleTime 0 the client would treat it as
          // already stale and refetch it straight after hydration - doing
          // the request twice.
          staleTime: 30 * 1000,
          // One shot on the server. A failed prefetch is simply not
          // dehydrated, and the client fetches (and retries) on its own.
          retry: false,
        },
      },
    })
);
