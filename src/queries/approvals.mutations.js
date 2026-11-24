'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { approvalApi } from '@/api/approval.api';
import { approvalKeys, claimKeys, dashboardKeys, mutationKeys } from './keys';

/**
 * Removes one claim from whatever shape a queue query caches:
 *  - infinite queue:  { pages: [{ data, nextCursor }], pageParams }
 *  - preview page:    { data, nextCursor }
 * Returns a new object (never mutates), so React Query's structural
 * sharing sees the change and re-renders exactly the affected rows.
 */
function withoutClaim(cached, claimId) {
  if (!cached) return cached;
  const dropFrom = (page) => ({ ...page, data: page.data.filter((claim) => claim.id !== claimId) });

  if (Array.isArray(cached.pages)) {
    return { ...cached, pages: cached.pages.map(dropFrom) };
  }
  if (Array.isArray(cached.data)) {
    return dropFrom(cached);
  }
  return cached;
}

/**
 * Approves or rejects a claim, with an OPTIMISTIC update: the claim
 * disappears from every cached queue (the infinite list and the dashboard
 * preview) the moment the button is clicked, before the server answers.
 *
 * The full optimistic lifecycle:
 *  onMutate  - cancel in-flight queue fetches (a refetch landing now would
 *              overwrite the optimistic edit with pre-decision data), take a
 *              snapshot of every queue query, then edit them.
 *  onError   - put the snapshots back. The classic case here is a 409: a
 *              second approver reviewed the same claim a moment earlier.
 *  onSettled - success or failure, invalidate everything the decision can
 *              have changed, so the cache converges on the server's truth.
 *
 * Errors are left to the calling component (`meta.skipGlobalError`) because
 * a 409 deserves a specific "already reviewed" message, not a generic toast.
 * @param {string} claimId
 */
export function useReviewClaim(claimId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: mutationKeys.reviewClaim(claimId),
    mutationFn: (decision) =>
      approvalApi.reviewClaim(claimId, decision).then((response) => response.data),
    meta: { skipGlobalError: true },

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: approvalKeys.queue() });
      // [[queryKey, data], ...] for the infinite queue AND every preview size.
      const snapshots = queryClient.getQueriesData({ queryKey: approvalKeys.queue() });
      queryClient.setQueriesData({ queryKey: approvalKeys.queue() }, (cached) =>
        withoutClaim(cached, claimId)
      );
      return { snapshots };
    },

    onError: (_error, _decision, onMutateResult) => {
      onMutateResult?.snapshots.forEach(([queryKey, data]) =>
        queryClient.setQueryData(queryKey, data)
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: approvalKeys.all });
      queryClient.invalidateQueries({ queryKey: claimKeys.detail(claimId) });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}
