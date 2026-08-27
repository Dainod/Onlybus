// components/maps/useRouteDetails.ts
import { useEffect, useState } from 'react';
import api from '@/services/api';
import { RouteDetailRaw, Route, mapRouteDetail } from './types';

interface UseRouteDetailsResult {
  route: Route | null;
  loading: boolean;
  error: string | null;
}

export function useRouteDetails(routeId: number | null): UseRouteDetailsResult {
  const [route, setRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (routeId === null) {
      setRoute(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get<{ route: RouteDetailRaw }>(`/routes/${routeId}`)
      .then(({ data }) => {
        if (!cancelled) setRoute(mapRouteDetail(data.route));
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo cargar la ruta');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [routeId]);

  return { route, loading, error };
}