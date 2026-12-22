import { useEffect, useSyncExternalStore } from 'react';

type FigureData = typeof import('./figureData');

let data: FigureData | null = null;
let failed = false;
let loading = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function load() {
  if (data || loading) return;
  loading = true;
  failed = false;
  import('./figureData').then(
    (module) => { data = module; },
    () => { failed = true; },
  ).finally(() => {
    loading = false;
    listeners.forEach((listener) => listener());
  });
}

/** The muscle figure paths, fetched the first time anything asks for them. */
export function useFigureData(wanted = true) {
  const current = useSyncExternalStore(subscribe, () => data);
  const error = useSyncExternalStore(subscribe, () => failed);
  useEffect(() => { if (wanted) load(); }, [wanted]);
  return { data: current, failed: error };
}
