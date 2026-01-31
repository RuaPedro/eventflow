const API_BASE_URL = (import.meta.env.VITE_API_BASE ?? 'http://localhost:8000').replace(
  /\/$/,
  '',
);

export const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getApiUrl = (path = '') => {
  const cleanPath = path.replace(/^\/+/, '');
  return `${API_BASE_URL}/${cleanPath}`;
};

export const defaultHeaders = {
  'Content-Type': 'application/json',
};

export default {
  API_BASE_URL,
  getApiUrl,
  defaultHeaders,
  getAuthHeaders,
};
