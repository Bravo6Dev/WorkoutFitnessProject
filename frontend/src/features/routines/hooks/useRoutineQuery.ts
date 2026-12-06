import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../../../api/client';
import { getRoutine, listRoutines } from '../../../api/routines';

type QueryState<T> = { data: T; error?: never } | { data?: never; error: string } | null;

function useRoutineQuery<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<QueryState<T>>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ data });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ error: error instanceof ApiError ? error.message : 'Could not load routines. Try again.' });
        }
      },
    );
    return () => controller.abort();
  }, [load, attempt]);

  return { data: state?.data, error: state?.error, retry: () => {
    setState(null);
    setAttempt((previous) => previous + 1);
  } };
}

export function useRoutineList() {
  return useRoutineQuery(listRoutines);
}

export function useRoutine(id: string) {
  const load = useCallback((signal: AbortSignal) => getRoutine(id, signal), [id]);
  return useRoutineQuery(load);
}
