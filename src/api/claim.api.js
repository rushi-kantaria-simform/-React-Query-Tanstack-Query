import axiosInstance from '@/api/interceptors';
import { API_ENDPOINTS } from '@/constants/api';

/*
 * Every GET takes an optional axios `config` so React Query can pass the
 * AbortSignal it creates for each fetch (`queryFn: ({ signal }) => ...`).
 * When a query is cancelled - its key changed, its last observer unmounted
 * mid-fetch, or `queryClient.cancelQueries()` ran - axios aborts the HTTP
 * request instead of letting a stale response land in the cache.
 */
export const claimApi = {
  /**
   * Submits a new expense claim.
   * @param {{ title: string, claimItems: Array<{ expenseDate: string, category: string, amount: number, description?: string }> }} data
   * @returns {Promise<import('axios').AxiosResponse<{ id: string, claimNumber: string, status: string, totalAmount: number }>>}
   */
  createClaim(data) {
    return axiosInstance.post(API_ENDPOINTS.CLAIMS, data);
  },

  /**
   * Fetches ALL of the current claimant's claims as a bare array (no paging
   * params sent). The dashboard needs every row to draw its trend and totals.
   * @param {import('axios').AxiosRequestConfig} [config]
   * @returns {Promise<import('axios').AxiosResponse<Array<object>>>}
   */
  getClaims(config) {
    return axiosInstance.get(API_ENDPOINTS.CLAIMS, config);
  },

  /**
   * Fetches one page of the claimant's claims. Sending `page` switches the
   * API into its opt-in paged mode.
   * @param {{ page: number, limit: number, status?: string | null }} params
   * @param {import('axios').AxiosRequestConfig} [config]
   * @returns {Promise<import('axios').AxiosResponse<{ data: Array<object>, pagination: { page: number, limit: number, total: number, totalPages: number } }>>}
   */
  getClaimsPage({ page, limit, status }, config) {
    return axiosInstance.get(API_ENDPOINTS.CLAIMS, {
      ...config,
      params: { page, limit, ...(status ? { status } : {}) },
    });
  },

  /**
   * Fetches a single claim with its claim items and history.
   * @param {string} id
   * @param {import('axios').AxiosRequestConfig} [config]
   * @returns {Promise<import('axios').AxiosResponse<object>>}
   */
  getClaimById(id, config) {
    return axiosInstance.get(API_ENDPOINTS.CLAIM_BY_ID(id), config);
  },

  /**
   * Edits a rejected claim and resubmits it for approval. Claim items with
   * an `id` are updated in place, items without one are created, and any
   * original claim item omitted from the array is deleted (fails with 409
   * if it has a receipt attached).
   * @param {string} id
   * @param {{ title: string, claimItems: Array<{ id?: string, expenseDate: string, category: string, amount: number, description?: string }> }} data
   * @returns {Promise<import('axios').AxiosResponse<{ id: string, claimNumber: string, status: string, totalAmount: number }>>}
   */
  editClaim(id, data) {
    return axiosInstance.patch(API_ENDPOINTS.CLAIM_BY_ID(id), data);
  },
};
