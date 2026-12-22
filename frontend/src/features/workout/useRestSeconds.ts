import { useEffect, useState } from 'react';
import { restSecondsLeft } from './workoutDraft';

/** Seconds left of a rest, re-read on each second boundary and when the tab comes back. */
export function useRestSeconds(endAt: number | undefined) {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (endAt === undefined) return;
    const end = endAt;
    let timeout: number;
    function tick() {
      window.clearTimeout(timeout);
      setTick((value) => value + 1);
      const milliseconds = end - Date.now();
      if (milliseconds > 0) timeout = window.setTimeout(tick, milliseconds % 1000 || 1000);
    }
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [endAt]);

  return endAt === undefined ? 0 : restSecondsLeft(endAt);
}
