import axios from 'axios';

/**
 * Shared Axios instance configured with the API base URL and default headers.
 * Interceptor logic lives separately in `interceptors.js`.
 *
 * The version prefix is joined on here rather than written into
 * `API_ENDPOINTS`, so there is one place to change for /v2 instead of twelve
 * - and so each endpoint constant keeps naming a resource rather than an
 * address. It is also kept out of NEXT_PUBLIC_API_BASE_URL deliberately:
 * which version this build speaks is a fact about this code, not about the
 * environment it happens to be pointed at.
 */
const API_VERSION = '/v1';

const axiosInstance = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}${API_VERSION}`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
