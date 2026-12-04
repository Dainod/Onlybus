// components/favorites/useFavorites.ts
// Estado compartido de favoritos: Rutas, Favoritos y Perfil leen lo mismo,
// así marcar un corazón en una pestaña se refleja al instante en las demás.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import api from '@/services/api';
import { useSession } from '@/services/session';

// GET /api/favorites -> { ok, total, data: FavoriteRaw[] }
interface FavoriteRaw {
  id: number;
  user_id: number;
  route_id: number;
  routes: { id: number; name: string };
}

export interface Favorite {
  id: number; // id del registro en favorites (para DELETE)
  routeId: number;
  routeName: string;
}

interface FavoritesState {
  items: Favorite[];
  loading: boolean;
  error: string | null;
  ownerToken: string | null; // de qué sesión son estos datos
}

let state: FavoritesState = { items: [], loading: false, error: null, ownerToken: null };
const listeners = new Set<() => void>();
const setState = (next: Partial<FavoritesState>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const mapFavorite = (raw: FavoriteRaw): Favorite => ({
  id: raw.id,
  routeId: raw.route_id,
  routeName: raw.routes?.name ?? `Ruta ${raw.route_id}`,
});

export function useFavorites() {
  const snapshot = useSyncExternalStore(subscribe, () => state);
  const { token, loaded } = useSession();

  const refetch = useCallback(async () => {
    if (!token) return;
    setState({ loading: true, error: null });
    try {
      const { data } = await api.get<{ data: FavoriteRaw[] }>('/favorites');
      setState({ items: data.data.map(mapFavorite), ownerToken: token });
    } catch (e) {
      setState({ error: 'No se pudieron cargar tus favoritos' });
    } finally {
      setState({ loading: false });
    }
  }, [token]);

  // Al cambiar de sesión: limpiar datos del usuario anterior y recargar
  useEffect(() => {
    if (!loaded) return;
    if (!token) {
      if (state.ownerToken) setState({ items: [], ownerToken: null, error: null });
      return;
    }
    if (state.ownerToken !== token && !state.loading) refetch();
  }, [token, loaded, refetch]);

  const isFavorite = useCallback(
    (routeId: number) => snapshot.items.some((f) => f.routeId === routeId),
    [snapshot.items]
  );

  const add = useCallback(async (routeId: number, routeName: string) => {
    // Optimista: se muestra de inmediato, se confirma con el backend
    const temp: Favorite = { id: -routeId, routeId, routeName };
    setState({ items: [temp, ...state.items] });
    try {
      const { data } = await api.post<{ data: FavoriteRaw }>('/favorites', { route_id: routeId });
      setState({
        items: state.items.map((f) => (f.id === temp.id ? mapFavorite(data.data) : f)),
      });
    } catch (e: any) {
      if (e.response?.status === 409) {
        refetch(); // ya existía en el backend; sincronizamos
        return;
      }
      setState({ items: state.items.filter((f) => f.id !== temp.id) });
      throw e;
    }
  }, [refetch]);

  const remove = useCallback(async (routeId: number) => {
    const fav = state.items.find((f) => f.routeId === routeId);
    if (!fav) return;
    setState({ items: state.items.filter((f) => f.routeId !== routeId) });
    try {
      if (fav.id > 0) await api.delete(`/favorites/${fav.id}`);
    } catch (e) {
      setState({ items: [fav, ...state.items] });
      throw e;
    }
  }, []);

  const toggle = useCallback(
    (routeId: number, routeName: string) =>
      isFavorite(routeId) ? remove(routeId) : add(routeId, routeName),
    [isFavorite, add, remove]
  );

  return { ...snapshot, refetch, isFavorite, add, remove, toggle };
}
