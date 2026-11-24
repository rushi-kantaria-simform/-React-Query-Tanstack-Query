'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { claimApi } from '@/api/claim.api';
import { receiptApi } from '@/api/receipt.api';
import { claimKeys, dashboardKeys, mutationKeys } from './keys';
import { getErrorMessage } from '@/lib/errors';
import { parseBlobErrorMessage } from '@/utils/helpers';
import { saveBlob } from '@/utils/download';

/**
 * Submits a new claim. Everything except the key comes from
 * `setMutationDefaults(mutationKeys.createClaim, ...)` in lib/queryClient.js,
 * because a claim queued while offline must still be sendable after a
 * page reload, when this hook's closure no longer exists.
 *
 * `isPaused` is true while it waits for the network: the request has NOT
 * been sent, so there is no risk of it reaching the server twice.
 */
export function useCreateClaim() {
  return useMutation({ mutationKey: mutationKeys.createClaim });
}

/**
 * Edits a rejected claim and resubmits it.
 *
 * Two cache writes, for two different purposes:
 *  1. `setQueryData` merges the response into the cached detail at once, so
 *     the detail page we navigate to shows PENDING_L1 immediately - it can
 *     never flash the old REJECTED status (and its Edit button) first.
 *  2. `invalidateQueries` marks the detail, the lists and the dashboard
 *     stale, so each refetches the full truth (new item ids, the
 *     RESUBMITTED history entry) the next time something displays it.
 * Neither is returned/awaited, so navigation isn't held up by refetches.
 * @param {string} id
 */
export function useEditClaim(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => claimApi.editClaim(id, payload).then((response) => response.data),
    meta: { errorMessage: 'Failed to update claim' },
    onSuccess: (updated, payload) => {
      queryClient.setQueryData(claimKeys.detail(id), (old) =>
        old ? { ...old, ...updated, title: payload.title } : old
      );
      queryClient.invalidateQueries({ queryKey: claimKeys.detail(id), refetchType: 'none' });
      queryClient.invalidateQueries({ queryKey: claimKeys.lists() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

/**
 * Uploads a receipt for one claim item.
 *
 * Variables are `{ claimItemId, file }` rather than a ready FormData, so
 * the detail page can read the pending upload's file name through
 * `useMutationState` and render an "Uploading..." row while it runs.
 *
 * `onSettled` RETURNS the invalidation promise, which keeps the mutation
 * pending until the refetched receipt list has arrived - so the pending row
 * disappears in the same render that the real row appears, with no gap and
 * no duplicate.
 * @param {string} claimId
 */
export function useUploadReceipt(claimId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: mutationKeys.uploadReceipt(claimId),
    mutationFn: ({ claimItemId, file }) => {
      const formData = new FormData();
      formData.append('claimItemId', claimItemId);
      formData.append('receipt', file);
      return receiptApi.uploadReceipt(claimId, formData).then((response) => response.data);
    },
    meta: { errorMessage: 'Upload failed. Please try again.' },
    onSettled: () => queryClient.invalidateQueries({ queryKey: claimKeys.receipts(claimId) }),
  });
}

/**
 * Downloads one receipt file.
 *
 * A GET, but deliberately a mutation and not a query: it is a one-off,
 * user-triggered action whose result (a binary blob) must not be cached,
 * persisted to localStorage or refetched on window focus. A mutation gives
 * the pending/error state without any of that.
 * @param {string} claimId
 */
export function useDownloadReceipt(claimId) {
  return useMutation({
    mutationFn: (receipt) =>
      receiptApi
        .downloadReceipt(claimId, receipt.id)
        .then((response) => ({ blob: response.data, receipt })),
    // The error body arrives as a Blob (responseType: 'blob'), which the
    // global handler can't read - so this mutation reports its own errors.
    meta: { skipGlobalError: true },
    onSuccess: ({ blob, receipt }) => saveBlob(blob, receipt.fileName),
    onError: async (error) => {
      const blobMessage =
        error?.response?.data instanceof Blob
          ? await parseBlobErrorMessage(error.response.data)
          : null;
      message.error(blobMessage || getErrorMessage(error, 'Failed to download receipt'));
    },
  });
}
