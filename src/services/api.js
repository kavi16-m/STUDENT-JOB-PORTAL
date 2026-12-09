import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://student-job-portal-2-1-whi9.onrender.com/api';
export const ASSET_BASE_URL = import.meta.env.VITE_ASSET_URL || 'https://student-job-portal-2-1-whi9.onrender.com';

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
