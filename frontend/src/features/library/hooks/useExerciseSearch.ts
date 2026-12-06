import { useEffect, useState } from 'react';
import { ApiError } from '../../../api/client';
import { listExercises, type Exercise } from '../../../api/exercises';

type Results = { items: Exercise[] } | { error: string };

export function useExerciseSearch(search: string, groupId?: number) {
  const [results, setResults] = useState<Results | null>(null);
  const [revision, setRevision] = useState(0);
  const term = search.trim();

  useEffect(() => {
    const controller = new AbortController();
    setResults(null);
    const timer = window.setTimeout(() => {
      listExercises(term, groupId, controller.signal).then(
        (items) => {
          if (!controller.signal.aborted) setResults({ items });
        },
        (error: unknown) => {
          if (!controller.signal.aborted) {
            setResults({ error: error instanceof ApiError ? error.message : 'Could not load exercises.' });
          }
        },
      );
    }, term ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [term, groupId, revision]);

  return { results, refresh: () => setRevision((value) => value + 1) };
}
