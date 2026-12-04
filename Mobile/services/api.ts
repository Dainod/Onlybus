import axios from "axios";
import { SERVER_URL } from "../constants/config";
import { clearSession, getToken, loadSession } from "./session";

const api = axios.create({
  baseURL: `${SERVER_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Adjunta el token JWT (si hay sesión) a todas las peticiones
api.interceptors.request.use(async (config) => {
  await loadSession();
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el backend dice que el token es inválido/expirado, cerramos la sesión
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const msg: string = error.response?.data?.error ?? "";
    if (getToken() && (status === 401 || (status === 403 && msg.includes("Token")))) {
      await clearSession();
    }
    return Promise.reject(error);
  }
);

export default api;
//192.168.1.10
