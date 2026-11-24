/**
 * Query key factories - the ONE place query keys are built.
 *
 * A query key is the cache's address for a piece of server state. Keys are
 * hierarchical arrays, so a prefix matches everything below it:
 *
 *   ['claims']                                     claimKeys.all
 *   ['claims', 'list']                             claimKeys.lists()
 *   ['claims', 'list', 'all']                      claimKeys.allList()
 *   ['claims', 'list', 'page', { page, limit, status }]
 *   ['claims', 'detail', id]                       claimKeys.detail(id)
 *   ['claims', 'detail', id, 'receipts']           claimKeys.receipts(id)
 *
 * so `invalidateQueries({ queryKey: claimKeys.lists() })` refreshes the
 * dashboard's full list AND every cached page of My Claims in one call,
 * without touching any claim detail.
 *
 * Building keys by hand at each call site is how caches drift apart: one
 * component writes ['claim', id], another reads ['claims', id], and an
 * invalidation silently misses. Always go through these factories.
 *
 * Anything a query's result depends on must be IN its key (page, limit,
 * status filter, id). The key is how React Query knows two requests are
 * different; leave a parameter out and page 2 is served from page 1's slot.
 */

export const authKeys = {
  all: ['auth'],
  me: () => [...authKeys.all, 'me'],
};

export const claimKeys = {
  all: ['claims'],
  lists: () => [...claimKeys.all, 'list'],
  allList: () => [...claimKeys.lists(), 'all'],
  page: ({ page, limit, status }) => [
    ...claimKeys.lists(),
    'page',
    { page, limit, status: status ?? null },
  ],
  details: () => [...claimKeys.all, 'detail'],
  detail: (id) => [...claimKeys.details(), id],
  receipts: (id) => [...claimKeys.detail(id), 'receipts'],
};

export const approvalKeys = {
  all: ['approvals'],
  queue: () => [...approvalKeys.all, 'queue'],
  queueInfinite: (limit) => [...approvalKeys.queue(), 'infinite', { limit }],
  queuePreview: (limit) => [...approvalKeys.queue(), 'preview', { limit }],
  history: () => [...approvalKeys.all, 'history'],
};

export const dashboardKeys = {
  all: ['dashboard'],
};

/** Mutation keys - needed for useMutationState filters and setMutationDefaults. */
export const mutationKeys = {
  createClaim: ['claims', 'create'],
  uploadReceipt: (claimId) => ['receipts', 'upload', claimId],
  reviewClaim: (claimId) => ['approvals', 'review', claimId],
};
