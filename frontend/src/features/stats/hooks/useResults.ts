import { useEffect, useState } from 'react';
import { ApiError } from '../../../api/client';

export function useResults<Result>(load: (signal: AbortSignal) => Promise<Result>, fallback: string) {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{
    load: typeof load;
    attempt: number;
    outcome: { data: Result; error?: never } | { error: ApiError; data?: never };
  }>();

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal).then((data) => {
      if (!controller.signal.aborted) setResponse({ load, attempt, outcome: { data } });
    }, (failure: unknown) => {
      const error = failure instanceof ApiError ? failure : new ApiError(0, fallback);
      if (!controller.signal.aborted) setResponse({ load, attempt, outcome: { error } });
    });
    return () => controller.abort();
  }, [attempt, fallback, load]);

  const current = response?.load === load && response.attempt === attempt ? response.outcome : undefined;
  return { data: current?.data, error: current?.error, loading: current === undefined, retry: () => setAttempt((value) => value + 1) };
}
