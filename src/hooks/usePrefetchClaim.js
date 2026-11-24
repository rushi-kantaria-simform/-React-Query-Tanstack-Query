'use client';

import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { claimQueries } from '@/queries/claims.queries';

/**
 * Prefetch-on-intent (topic 7). Hovering or focusing a "View" button starts
 * loading that claim's detail and receipts; by the time the click's route
 * change finishes, the data is usually already in the cache, so the detail
 * page renders instantly instead of showing a spinner.
 *
 * prefetchQuery respects staleTime: if the claim is already cached and
 * fresh it does nothing, so sweeping the mouse down a table costs nothing
 * on the second pass. It never throws, and its result is not returned -
 * prefetching is purely a cache warm-up.
 * @returns {(claimId: string) => void}
 */
export function usePrefetchClaim() {
  const queryClient = useQueryClient();

  return useCallback(
    (claimId) => {
      queryClient.prefetchQuery(claimQueries.detail(claimId));
      queryClient.prefetchQuery(claimQueries.receipts(claimId));
    },
    [queryClient]
  );
}
