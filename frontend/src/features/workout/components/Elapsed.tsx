import { useEffect, useState } from 'react';
import { formatClock } from '../workoutDraft';

/** Time since the workout started. Shown only, never saved. */
export function Elapsed({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [startedAt]);

  return <span role="timer" aria-label="Elapsed time">{formatClock(Math.max(0, Math.floor((now - startedAt) / 1000)))}</span>;
}
