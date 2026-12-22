import type { MuscleGroup } from '../../api/muscleGroups';
import type { LoadedSearch } from './hooks/useExerciseSearch';

interface LibraryMemory {
  userId: number;
  /** The history entry this was seen on, so only Back or Forward to it restores the position. */
  key: string;
  scrollY: number;
  loaded: LoadedSearch | null;
  groups: MuscleGroup[] | null;
}

let memory: LibraryMemory | null = null;

/** Another account's library is never handed out. */
export function recall(userId: number) {
  return memory?.userId === userId ? memory : null;
}

export function remember(next: LibraryMemory) {
  memory = next;
}

export function rememberScroll(scrollY: number) {
  if (memory) memory.scrollY = scrollY;
}
