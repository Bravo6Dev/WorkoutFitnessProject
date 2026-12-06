import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../../api/client';
import { getSession } from '../../../api/sessions';

export function useHistoryQuery<T>(load: (signal: AbortSignal) => Promise<T>, fallback: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal).then((result) => {
      if (!controller.signal.aborted) setData(result);
    }, (failure: unknown) => {
      if (!controller.signal.aborted) setError(failure instanceof ApiError ? failure.message : fallback);
    });
    return () => controller.abort();
  }, [attempt, fallback, load]);

  function retry() {
    setError('');
    setAttempt((value) => value + 1);
  }

  return { data, error, retry };
}

export function useSession(id: string) {
  const load = useCallback((signal: AbortSignal) => getSession(id, signal), [id]);
  return useHistoryQuery(load, 'Could not load this workout. Try again.');
}
