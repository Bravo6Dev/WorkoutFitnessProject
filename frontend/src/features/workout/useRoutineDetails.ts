import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../api/client';
import { getRoutine, type Routine } from '../../api/routines';

export type RoutineDetails = { data?: Routine; error?: string };

/** Loads the routines being looked at, once each for as long as the screen is open. */
export function useRoutineDetails(ids: number[]) {
  const [details, setDetails] = useState<Record<number, RoutineDetails>>({});
  const requests = useRef(new Map<number, AbortController>());
  const [attempt, setAttempt] = useState(0);
  const wanted = ids.join(',');

  useEffect(() => {
    for (const id of wanted ? wanted.split(',').map(Number) : []) {
      if (requests.current.has(id)) continue;
      const controller = new AbortController();
      requests.current.set(id, controller);
      getRoutine(String(id), controller.signal).then(
        (data) => { if (!controller.signal.aborted) setDetails((previous) => ({ ...previous, [id]: { data } })); },
        (failure: unknown) => {
          if (!controller.signal.aborted) setDetails((previous) => ({ ...previous, [id]: { error: failure instanceof ApiError ? failure.message : 'Could not load this routine.' } }));
        },
      );
    }
  }, [wanted, attempt]);

  useEffect(() => {
    const pending = requests.current;
    return () => {
      pending.forEach((controller) => controller.abort());
      pending.clear();
    };
  }, []);

  const retry = useCallback((id: number) => {
    requests.current.delete(id);
    setDetails((previous) => ({ ...previous, [id]: {} }));
    setAttempt((value) => value + 1);
  }, []);

  return { details, retry };
}
