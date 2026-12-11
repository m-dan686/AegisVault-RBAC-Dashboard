import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

const toastListeners = new Set();

export function subscribeToast(listener) {
  toastListeners.add(listener);
  return () => toastListeners.delete(listener);
}

function emitToast(payload) {
  toastListeners.forEach((fn) => fn(payload));
}

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const data = error?.response?.data || {};
    if (status === 403) {
      const message =
        data.message ||
        (data.code === 'ACCOUNT_SUSPENDED'
          ? 'Your account has been suspended.'
          : 'Access denied: missing required permission.');
      emitToast({ type: 'error', message });
    } else if (status === 401) {
      const hadToken = !!localStorage.getItem('token');
      if (hadToken && !String(error?.config?.url || '').includes('/auth/login')) {
        localStorage.removeItem('token');
        emitToast({ type: 'error', message: 'Session expired. Please sign in again.' });
        window.dispatchEvent(new CustomEvent('auth:logout'));
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
