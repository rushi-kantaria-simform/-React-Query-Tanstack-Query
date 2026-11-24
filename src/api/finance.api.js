import axiosInstance from '@/api/interceptors';
import { API_ENDPOINTS } from '@/constants/api';

export const financeApi = {
  /**
   * Downloads approved claims within a date range as a CSV file.
   * @param {{ startDate: string, endDate: string }} params - both YYYY-MM-DD
   * @returns {Promise<import('axios').AxiosResponse<Blob>>}
   */
  exportClaims({ startDate, endDate }) {
    return axiosInstance.get(API_ENDPOINTS.FINANCE_EXPORT, {
      params: { startDate, endDate },
      responseType: 'blob',
      timeout: 0,
    });
  },
};
