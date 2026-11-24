import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { approvalApi } from '@/api/approval.api';
import { approvalKeys } from './keys';

export const QUEUE_PAGE_SIZE = 10;

export const approvalQueries = {
  /**
   * The pending queue as an infinite query: data is `{ pages, pageParams }`,
   * one entry per loaded page. Each page's `pageParam` is the API's opaque
   * keyset cursor.
   *
   * `getNextPageParam` returning undefined is what flips `hasNextPage` to
   * false, so the API's `null` (last page) is mapped to undefined.
   *
   * `staleTime: 0` - this is the most contested list in the app (several
   * approvers work the same queue), so it is always treated as stale and
   * refetched on mount and focus. On a refetch React Query re-requests
   * every loaded page in sequence, recomputing each cursor from the fresh
   * page before it, so the pages never drift out of step.
   */
  queueInfinite: (limit = QUEUE_PAGE_SIZE) =>
    infiniteQueryOptions({
      queryKey: approvalKeys.queueInfinite(limit),
      queryFn: ({ pageParam, signal }) =>
        approvalApi
          .getApprovalsPage({ limit, cursor: pageParam }, { signal })
          .then((response) => response.data),
      initialPageParam: null,
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      staleTime: 0,
      meta: { label: 'the approval queue' },
    }),

  /** The first few queue rows for the approver dashboard - one small page, not the whole queue. */
  queuePreview: (limit = 5) =>
    queryOptions({
      queryKey: approvalKeys.queuePreview(limit),
      queryFn: ({ signal }) =>
        approvalApi.getApprovalsPage({ limit }, { signal }).then((response) => response.data),
      staleTime: 0,
      meta: { label: 'the approval queue' },
    }),

  history: () =>
    queryOptions({
      queryKey: approvalKeys.history(),
      queryFn: ({ signal }) =>
        approvalApi.getApprovalHistory({ signal }).then((response) => response.data),
      meta: { label: 'your approval history' },
    }),
};
