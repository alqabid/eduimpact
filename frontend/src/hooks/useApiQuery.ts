import { useCallback, useEffect, useState } from 'react';
import { normalizeApiError } from '../services/apiClient';
import type { ApiMeta, ApiResponse } from '../types';

export interface UseApiQueryResult<T> {
  data: T | null;
  meta: ApiMeta | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useApiQuery<T>(
  fetcher: () => Promise<ApiResponse<T>>,
  deps: unknown[]
): UseApiQueryResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetcher()
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
          setMeta(res.meta);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const normalized = normalizeApiError(err);
          setError(normalized.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadTick]);

  return { data, meta, loading, error, refetch };
}
