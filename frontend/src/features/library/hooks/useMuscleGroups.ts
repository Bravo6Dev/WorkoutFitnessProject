import { useEffect, useState } from 'react';
import { ApiError } from '../../../api/client';
import { listMuscleGroups, type MuscleGroup } from '../../../api/muscleGroups';

export function useMuscleGroups(initial: MuscleGroup[] | null) {
  const [groups, setGroups] = useState(initial);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const known = initial !== null;

  useEffect(() => {
    if (known) return;
    const controller = new AbortController();
    setError('');
    listMuscleGroups(controller.signal).then(
      (items) => { if (!controller.signal.aborted) setGroups(items); },
      (failure: unknown) => {
        if (!controller.signal.aborted) setError(failure instanceof ApiError ? failure.message : 'Could not load muscle groups.');
      },
    );
    return () => controller.abort();
  }, [known, attempt]);

  return { groups, error, retry: () => setAttempt((value) => value + 1) };
}
