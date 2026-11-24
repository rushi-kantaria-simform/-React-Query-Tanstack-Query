import axiosInstance from '@/api/axios';
import { getToken, removeToken } from '@/utils/storage';
import { API_ENDPOINTS } from '@/constants/api';
import { APP_ROUTES } from '@/constants/routes';
import { PERSIST_KEY } from '@/lib/persister';

/**
 * Attaches the stored JWT, if any, as a Bearer Authorization header.
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * On a 401 from a protected endpoint, clears the stored token and redirects
 * to login. Excludes the login endpoint itself, since invalid credentials
 * also return 401 and must surface as a form error instead of a redirect.
 *
 * The redirect is a full page load, which skips React entirely - so the
 * React Query cache persisted to localStorage is wiped here too. Otherwise
 * the next page load would restore the expired user's claims, and resume
 * any offline mutation they left paused under whoever logs in next.
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isLoginRequest = url.includes(API_ENDPOINTS.LOGIN);

    if (status === 401 && !isLoginRequest) {
      removeToken();
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(PERSIST_KEY);
        // Already on /login: reloading it would loop forever if anything on
        // that page keeps getting a 401.
        if (window.location.pathname !== APP_ROUTES.LOGIN) {
          window.location.href = APP_ROUTES.LOGIN;
        }
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
