import { useEffect, useState } from 'react';

// Outside React so that switching between the workout and another tab never repeats the alert.
let announced: number | undefined;
// A rest first seen this long after it ended (reload, reopened app) is old news.
const staleAfter = 10_000;

/** Vibrates once when a rest ends and returns the text for a live region, which is empty until then. */
export function useRestAnnouncement(endAt: number | undefined) {
  const [completed, setCompleted] = useState<number>();

  useEffect(() => {
    if (endAt === undefined) return;
    const end = endAt;
    let timeout: number;
    function check() {
      window.clearTimeout(timeout);
      const remaining = end - Date.now();
      if (remaining > 0) {
        timeout = window.setTimeout(check, remaining);
        return;
      }
      if (announced === end) return;
      announced = end;
      if (-remaining > staleAfter) return;
      // Browsers refuse, and log, a vibration before the first tap on the page.
      const touched = navigator.userActivation?.hasBeenActive ?? true;
      if (touched && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(150);
      setCompleted(end);
    }
    timeout = window.setTimeout(check, 0);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', check);
    };
  }, [endAt]);

  return completed !== undefined && completed === endAt ? 'Rest done' : '';
}
