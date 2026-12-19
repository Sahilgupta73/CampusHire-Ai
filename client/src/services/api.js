import axios from 'axios';

/**
 * Centralized Axios client configured for httpOnly cookie auth and normalized errors.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedCallback = null;

/**
 * Register a callback (e.g., from AuthContext) to handle 401 Unauthorized responses.
 */
export function registerUnauthorizedHandler(callback) {
  unauthorizedCallback = callback;
  return () => {
    if (unauthorizedCallback === callback) {
      unauthorizedCallback = null;
    }
  };
}

// Request Interceptor: attach X-Requested-With header on all outgoing requests
api.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};
    config.headers['X-Requested-With'] = 'XMLHttpRequest';

    // Let the browser automatically set multipart/form-data with boundary for FormData uploads
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
      } else {
        delete config.headers['Content-Type'];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: trigger 401 handler and normalize error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401 && typeof unauthorizedCallback === 'function') {
      unauthorizedCallback(error);
    }

    const normalizedMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'An unexpected network error occurred.';

    const normalizedError = new Error(normalizedMessage);
    normalizedError.status = status;
    normalizedError.details = error?.response?.data?.details || null;
    normalizedError.originalError = error;

    return Promise.reject(normalizedError);
  }
);

export default api;
