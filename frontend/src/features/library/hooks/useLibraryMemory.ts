import { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import type { MuscleGroup } from '../../../api/muscleGroups';
import { recall, remember, rememberScroll } from '../libraryMemory';
import type { LoadedSearch } from './useExerciseSearch';

/** What the last visit left behind: results and scroll position on Back or Forward, muscle groups always. */
export function useLibraryMemory(userId: number) {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const [previous] = useState(() => {
    const seen = recall(userId);
    const returning = navigationType === 'POP' && seen?.key === key;
    return {
      groups: seen?.groups ?? null,
      loaded: returning ? seen.loaded : null,
      scrollY: returning ? seen.scrollY : null,
    };
  });

  useLayoutEffect(() => {
    if (previous.scrollY !== null) window.scrollTo(0, previous.scrollY);
  }, [previous]);

  // Recorded while scrolling: once Back has been pressed, the position already belongs to the next page.
  useLayoutEffect(() => {
    const record = () => rememberScroll(window.scrollY);
    window.addEventListener('scroll', record, { passive: true });
    return () => window.removeEventListener('scroll', record);
  }, []);

  return previous;
}

export function useRememberLibrary(userId: number, loaded: LoadedSearch | null, groups: MuscleGroup[] | null) {
  const { key } = useLocation();
  useEffect(() => {
    remember({ userId, key, loaded, groups, scrollY: window.scrollY });
  }, [userId, key, loaded, groups]);
}
