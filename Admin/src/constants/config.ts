export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

// Cada cuánto se refresca la flota en vivo (ms)
export const FLEET_REFRESH_MS = 15_000;

// Centro por defecto del mapa cuando aún no hay buses con ubicación
export const DEFAULT_MAP_CENTER: [number, number] = [4.711, -74.0721];

export const TOKEN_STORAGE_KEY = 'onlybus_admin_token';
