import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/utils/errors';

type Options = { refreshMs?: number };

/** Ejecuta una carga asíncrona, expone loading/error y permite recargar o refrescar cada N ms. */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[] = [], { refreshMs }: Options = {}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async () => {
    try {
      const result = await loaderRef.current();
      setData(result);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    reload();
    if (!refreshMs) return;
    const id = window.setInterval(reload, refreshMs);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, refreshMs, ...deps]);

  return { data, loading, error, reload };
}
