// components/maps/useRoutes.ts
import { useEffect, useState, useCallback } from 'react';
import api from '@/services/api';
import { RouteListItemRaw, RouteSummary, mapRouteSummary } from './types';

interface UseRoutesResult {
  routes: RouteSummary[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useRoutes(): UseRoutesResult {
  const [routes, setRoutes] = useState<RouteSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<{ routes: RouteListItemRaw[] }>('/routes');
      setRoutes(data.routes.map(mapRouteSummary));
    } catch (e) {
      setError('No se pudieron cargar las rutas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  return { routes, loading, error, refetch: fetchRoutes };
}