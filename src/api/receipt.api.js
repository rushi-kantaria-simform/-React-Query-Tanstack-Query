import axiosInstance from '@/api/interceptors';
import { API_ENDPOINTS } from '@/constants/api';

export const receiptApi = {
  /**
   * Uploads a receipt file for one of a claim's items.
   * @param {string} claimId
   * @param {FormData} formData - must contain `claimItemId` and `receipt` (file)
   * @returns {Promise<import('axios').AxiosResponse<object>>}
   */
  uploadReceipt(claimId, formData) {
    return axiosInstance.post(API_ENDPOINTS.CLAIM_RECEIPTS(claimId), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * Fetches the receipts uploaded for a claim.
   * @param {string} claimId
   * @param {import('axios').AxiosRequestConfig} [config]
   * @returns {Promise<import('axios').AxiosResponse<Array<object>>>}
   */
  getReceipts(claimId, config) {
    return axiosInstance.get(API_ENDPOINTS.CLAIM_RECEIPTS(claimId), config);
  },

  /**
   * Downloads one receipt's file. The endpoint is auth-gated, so this goes
   * through axios (which attaches the Bearer token) rather than a plain link.
   * @param {string} claimId
   * @param {string} receiptId
   * @returns {Promise<import('axios').AxiosResponse<Blob>>}
   */
  downloadReceipt(claimId, receiptId) {
    return axiosInstance.get(API_ENDPOINTS.CLAIM_RECEIPT_DOWNLOAD(claimId, receiptId), {
      responseType: 'blob',
    });
  },
};
