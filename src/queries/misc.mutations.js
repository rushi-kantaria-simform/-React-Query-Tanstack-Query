'use client';

import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { financeApi } from '@/api/finance.api';

/** Registers a new account. The signup page shows its own errors inline. */
export function useSignup() {
  return useMutation({
    mutationFn: (payload) => authApi.signup(payload).then((response) => response.data),
    meta: { skipGlobalError: true },
  });
}

/**
 * Downloads approved claims in a date range as CSV. Like receipt downloads,
 * this is an imperative action, not cacheable state - so it's a mutation.
 * The page handles errors itself because they arrive as a Blob body.
 */
export function useExportClaims() {
  return useMutation({
    mutationFn: ({ startDate, endDate }) =>
      financeApi.exportClaims({ startDate, endDate }).then((response) => response.data),
    meta: { skipGlobalError: true },
  });
}
