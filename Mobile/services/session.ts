// services/session.ts
// Guarda el token JWT y los datos del usuario logueado.
// - Persiste en AsyncStorage para que la sesión sobreviva al cerrar la app.
// - Expone un hook `useSession()` para que cualquier pantalla se re-renderice
//   cuando el usuario inicia o cierra sesión.
import { useEffect, useSyncExternalStore } from 'react';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role_id: number;
}

interface SessionState {
  token: string | null;
  user: SessionUser | null;
  loaded: boolean; // true cuando ya se leyó AsyncStorage
}

const STORAGE_KEY = 'onlybus.session';

import { storage } from './storage';

let state: SessionState = { token: null, user: null, loaded: false };
const listeners = new Set<() => void>();

function setState(next: Partial<SessionState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function getToken() {
  return state.token;
}

let loadPromise: Promise<void> | null = null;
export function loadSession() {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const raw = await storage.getItem(STORAGE_KEY);
        if (raw) {
          const { token, user } = JSON.parse(raw);
          setState({ token, user, loaded: true });
          return;
        }
      } catch (e) {
        console.warn('[session] No se pudo leer la sesión:', e);
      }
      setState({ loaded: true });
    })();
  }
  return loadPromise;
}

export async function saveSession(token: string, user: SessionUser) {
  setState({ token, user, loaded: true });
  try {
    await storage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
  } catch (e) {
    console.warn('[session] No se pudo guardar la sesión:', e);
  }
}

export async function clearSession() {
  setState({ token: null, user: null, loaded: true });
  try {
    await storage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn('[session] No se pudo borrar la sesión:', e);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSession() {
  const snapshot = useSyncExternalStore(subscribe, () => state);
  useEffect(() => {
    loadSession();
  }, []);
  return {
    ...snapshot,
    isLoggedIn: !!snapshot.token,
    logout: clearSession,
  };
}
