import { useEffect, useState } from 'react';
import { ApiError } from '../../../api/client';
import { listExercises, type Exercise } from '../../../api/exercises';

type Results = { items: Exercise[] } | { error: string };

export interface LoadedSearch {
  term: string;
  groupId?: number;
  revision: number;
  results: Results;
}

/** `results` keeps the previous list while the next one loads; `stale` says it does not match the query yet. */
export function useExerciseSearch(search: string, groupId?: number, initial: LoadedSearch | null = null) {
  const [loaded, setLoaded] = useState(initial);
  const [revision, setRevision] = useState(initial?.revision ?? 0);
  const term = search.trim();

  useEffect(() => {
    const controller = new AbortController();
    const settle = (results: Results) => {
      if (!controller.signal.aborted) setLoaded({ term, groupId, revision, results });
    };
    const timer = window.setTimeout(() => {
      listExercises(term, groupId, controller.signal).then(
        (items) => settle({ items }),
        (error: unknown) => settle({ error: error instanceof ApiError ? error.message : 'Could not load exercises.' }),
      );
    }, term ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [term, groupId, revision]);

  const stale = !loaded || loaded.term !== term || loaded.groupId !== groupId || loaded.revision !== revision;
  // An old error says nothing about the request now running.
  const results = loaded && !(stale && 'error' in loaded.results) ? loaded.results : null;

  return {
    loaded,
    results,
    stale,
    refresh: () => setRevision((value) => value + 1),
    remove: (id: number) => setLoaded((current) => current && 'items' in current.results
      ? { ...current, results: { items: current.results.items.filter((exercise) => exercise.id !== id) } }
      : current),
  };
}
