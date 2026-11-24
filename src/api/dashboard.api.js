import axiosInstance from '@/api/interceptors';
import { API_ENDPOINTS } from '@/constants/api';

export const dashboardApi = {
  /**
   * Fetches the role-specific dashboard summary for the logged-in user.
   * @param {import('axios').AxiosRequestConfig} [config]
   * @returns {Promise<import('axios').AxiosResponse<object>>}
   */
  getDashboard(config) {
    return axiosInstance.get(API_ENDPOINTS.DASHBOARD, config);
  },
};
