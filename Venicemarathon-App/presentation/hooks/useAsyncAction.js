import { useCallback, useEffect, useRef, useState } from 'react';

import { toUserMessage } from '../../core/error/AppError';

/** Gère loading + erreur d'une action, et bloque les doubles clics. */
export default function useAsyncAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async (action) => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      if (mounted.current) setError(toUserMessage(e));
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }, []);

  return { loading, error, run };
}
