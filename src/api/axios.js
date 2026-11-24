import axios from 'axios';

/**
 * Shared Axios instance configured with the API base URL and default headers.
 * Interceptor logic lives separately in `interceptors.js`.
 */
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
