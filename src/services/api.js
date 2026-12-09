import axios from 'axios';

const API_ORIGIN = 'https://student-job-portal-2-1-whi9.onrender.com';
const configuredApiUrl = (import.meta.env.VITE_API_URL || `${API_ORIGIN}/api`).replace(/\/+$/, '');
const isLocalUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i;
const API_BASE_URL = !import.meta.env.DEV && isLocalUrl.test(configuredApiUrl)
  ? `${API_ORIGIN}/api`
  : configuredApiUrl.endsWith('/api')
  ? configuredApiUrl
  : `${configuredApiUrl}/api`;
const configuredAssetUrl = (import.meta.env.VITE_ASSET_URL || API_ORIGIN).replace(/\/+$/, '');
export const ASSET_BASE_URL = !import.meta.env.DEV && isLocalUrl.test(configuredAssetUrl)
  ? API_ORIGIN
  : configuredAssetUrl;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('cc_token')) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        localStorage.removeItem('cc_token');
      }
    }
    return Promise.reject(error);
  }
);

export const resolveAssetUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${ASSET_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

export default api;
