import { useCallback, useEffect, useState } from 'react';
import { ConsentItem } from '../types/readiness.types';
import { getConsent, setConsent } from '../api/readiness.api';

export function useConsent() {
  const [items, setItems] = useState<ConsentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setItems(await getConsent());
      setError(null);
    } catch {
      setError('Could not load your privacy settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const update = useCallback(async (purpose: string, granted: boolean) => {
    try {
      setItems(await setConsent(purpose, granted));
      setError(null);
    } catch {
      setError('Could not save that change. Please try again.');
    }
  }, []);

  const has = useCallback(
    (purpose: string) => items.some((i) => i.purpose === purpose && i.granted),
    [items],
  );

  return { items, loading, error, update, has, refresh };
}
