import axiosInstance from '@/api/interceptors';
import { API_ENDPOINTS } from '@/constants/api';

export const approvalApi = {
  /**
   * Fetches one page of the claims awaiting this approver's review, newest
   * first. Keyset-paginated: pass the previous page's `nextCursor` as
   * `cursor`; `nextCursor` is null on the last page.
   * @param {{ limit: number, cursor?: string | null }} params
   * @param {import('axios').AxiosRequestConfig} [config]
   * @returns {Promise<import('axios').AxiosResponse<{ data: Array<object>, nextCursor: string | null }>>}
   */
  getApprovalsPage({ limit, cursor }, config) {
    return axiosInstance.get(API_ENDPOINTS.APPROVALS, {
      ...config,
      params: { limit, ...(cursor ? { cursor } : {}) },
    });
  },

  /**
   * Fetches claims this approver has personally approved, newest first.
   * @param {import('axios').AxiosRequestConfig} [config]
   * @returns {Promise<import('axios').AxiosResponse<Array<object>>>}
   */
  getApprovalHistory(config) {
    return axiosInstance.get(API_ENDPOINTS.APPROVALS, {
      ...config,
      params: { status: 'APPROVED' },
    });
  },

  /**
   * Records an approve/reject decision on a claim.
   * @param {string} claimId
   * @param {{ status: 'APPROVED' | 'REJECTED', reason?: string }} data
   * @returns {Promise<import('axios').AxiosResponse<{ message: string, status: string }>>}
   */
  reviewClaim(claimId, data) {
    return axiosInstance.patch(API_ENDPOINTS.APPROVAL_BY_CLAIM_ID(claimId), data);
  },
};
