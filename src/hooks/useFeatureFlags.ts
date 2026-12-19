import { useCallback, useEffect, useState } from 'react';
import { FeatureFlags } from '../types/readiness.types';
import { getFlags } from '../api/readiness.api';

/** Flags default to off: if the backend can't be reached, nothing experimental shows. */
export function useFeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlags>({});

  const refresh = useCallback(() => {
    getFlags()
      .then(setFlags)
      .catch(() => setFlags({}));
  }, []);

  useEffect(refresh, [refresh]);

  const isOn = useCallback((key: string) => flags[key] === true, [flags]);
  return { flags, isOn, refresh };
}
