import axiosInstance from '@/api/interceptors';
import { API_ENDPOINTS } from '@/constants/api';

export const authApi = {
  /**
   * Authenticates a user with email/password.
   * @param {{ email: string, password: string }} data
   * @returns {Promise<import('axios').AxiosResponse<{ token: string }>>}
   */
  login(data) {
    return axiosInstance.post(API_ENDPOINTS.LOGIN, data);
  },

  /**
   * Registers a new user.
   * @param {{ name: string, email: string, password: string, role: string, approvalLevel?: number }} data
   * @returns {Promise<import('axios').AxiosResponse>}
   */
  signup(data) {
    return axiosInstance.post(API_ENDPOINTS.SIGNUP, data);
  },

  /**
   * Fetches the currently authenticated user's profile.
   * @param {import('axios').AxiosRequestConfig} [config] - e.g. `{ signal }` from React Query
   * @returns {Promise<import('axios').AxiosResponse<{ id: string, name: string, email: string, role: string }>>}
   */
  me(config) {
    return axiosInstance.get(API_ENDPOINTS.ME, config);
  },
};
