import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { claimApi } from '@/api/claim.api';
import { receiptApi } from '@/api/receipt.api';
import { claimKeys } from './keys';

/*
 * `queryOptions()` bundles a key with its fetcher and cache policy. The same
 * object feeds useQuery, useSuspenseQuery, prefetchQuery, getQueryData and
 * invalidateQueries, so the key and the function that fills it can never
 * drift apart between call sites.
 */
export const claimQueries = {
  /** Every claim as a bare array - the claimant dashboard derives all its figures from this. */
  all: () =>
    queryOptions({
      queryKey: claimKeys.allList(),
      queryFn: ({ signal }) => claimApi.getClaims({ signal }).then((response) => response.data),
      meta: { label: 'your claims' },
    }),

  /**
   * One server-side page of My Claims.
   *
   * `placeholderData: keepPreviousData` - when the key changes (next page,
   * new filter) the new key starts with no data. Without this the table
   * would collapse to a spinner on every page click; with it, the previous
   * page stays on screen (flagged `isPlaceholderData`) until the new one
   * lands.
   */
  page: ({ page, limit, status }) =>
    queryOptions({
      queryKey: claimKeys.page({ page, limit, status }),
      queryFn: ({ signal }) =>
        claimApi
          .getClaimsPage({ page, limit, status }, { signal })
          .then((response) => response.data),
      placeholderData: keepPreviousData,
      meta: { label: 'your claims' },
    }),

  detail: (id) =>
    queryOptions({
      queryKey: claimKeys.detail(id),
      queryFn: ({ signal }) =>
        claimApi.getClaimById(id, { signal }).then((response) => response.data),
      meta: { label: 'this claim' },
    }),

  receipts: (id) =>
    queryOptions({
      queryKey: claimKeys.receipts(id),
      queryFn: ({ signal }) =>
        receiptApi.getReceipts(id, { signal }).then((response) => response.data),
      meta: { label: 'receipts' },
    }),
};
