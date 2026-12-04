import axios from 'axios';
import { API_URL } from '@/constants/config';
import { session } from './session';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = session.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Se registra desde AuthContext: si el backend rechaza el token (401/403), se cierra la sesión.
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLogin = error.config?.url?.includes('/auth/login');
    if (!isLogin && (status === 401 || status === 403)) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

export default api;
