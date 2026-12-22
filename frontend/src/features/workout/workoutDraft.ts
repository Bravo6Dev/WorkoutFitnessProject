import type { MuscleGroup } from '../../api/muscleGroups';
import type { Routine } from '../../api/routines';
import { localToday, maxEntries, prepareSessionInput } from '../../utils/sessionInput';

export const noCompletedSets = 'Complete at least one set before finishing the workout.';
export const maxRestSeconds = 600;
export const defaultRestSeconds = 120;

export function clampRestSeconds(seconds: number) {
  return Math.min(maxRestSeconds, Math.max(0, seconds));
}

export function restSecondsLeft(endAt: number) {
  return clampRestSeconds(Math.ceil((endAt - Date.now()) / 1000));
}

export function formatClock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return minutes < 60 ? `${minutes}:${rest}` : `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${rest}`;
}

export interface WorkingSet {
  id: number;
  weight: string;
  reps: string;
  done: boolean;
  target?: { weight: number; reps: number };
}

export interface WorkingExercise {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  restSeconds: string;
  sets: WorkingSet[];
  isSystem?: boolean;
}

export interface RestTimer {
  exerciseId: number;
  exerciseName: string;
  endAt: number;
  /** Length of this rest in seconds, for the draining line. */
  total?: number;
}

export interface WorkoutDraft {
  name: string;
  sessionDate: string;
  notes: string;
  exercises: WorkingExercise[];
  timer: RestTimer | null;
  // Optional so that workouts saved in the browser before these existed still open.
  startedAt?: number;
  activeId?: number;
}

export function newDraft(routine?: Routine): WorkoutDraft {
  return {
    name: routine?.name ?? 'Workout',
    sessionDate: localToday(),
    notes: '',
    startedAt: Date.now(),
    exercises: routine?.exercises.map(({ exercise, restSeconds, sets }) => ({
      id: exercise.id, name: exercise.name, muscleGroup: exercise.muscleGroup, isSystem: exercise.isSystem, restSeconds: String(restSeconds),
      sets: sets.map(({ targetWeight, targetReps }, index) => ({
        id: index + 1, weight: String(targetWeight), reps: String(targetReps), done: false,
        target: { weight: targetWeight, reps: targetReps },
      })),
    })) ?? [],
    timer: null,
  };
}

export function nextSet(sets: WorkingSet[]): WorkingSet {
  const last = sets.at(-1);
  return { id: Math.max(0, ...sets.map((set) => set.id)) + 1, weight: last?.weight ?? '', reps: last?.reps ?? '', done: false };
}

export function restError(value: string) {
  return !/^\d+$/.test(value) || Number(value) > maxRestSeconds ? `Enter a whole number from 0 to ${maxRestSeconds}.` : undefined;
}

export function setCounts(draft: WorkoutDraft) {
  const sets = draft.exercises.flatMap((exercise) => exercise.sets);
  return { done: sets.filter((set) => set.done).length, total: sets.length };
}

/** The next unfinished set, starting with the given exercise and wrapping to earlier ones. */
export function nextUp(draft: WorkoutDraft, fromId?: number) {
  const at = Math.max(0, draft.exercises.findIndex((exercise) => exercise.id === fromId));
  for (const exercise of [...draft.exercises.slice(at), ...draft.exercises.slice(0, at)]) {
    const index = exercise.sets.findIndex((set) => !set.done);
    if (index >= 0) return { exercise, set: exercise.sets[index], index };
  }
  return null;
}

export function activeExercise(draft: WorkoutDraft) {
  return draft.exercises.find((exercise) => exercise.id === draft.activeId)
    ?? nextUp(draft)?.exercise
    ?? draft.exercises.at(0);
}

export function changeExercise(draft: WorkoutDraft, id: number, change: (exercise: WorkingExercise) => WorkingExercise): WorkoutDraft {
  return { ...draft, exercises: draft.exercises.map((exercise) => exercise.id === id ? change(exercise) : exercise) };
}

export function changeSet(draft: WorkoutDraft, exerciseId: number, setId: number, patch: Partial<WorkingSet>) {
  return changeExercise(draft, exerciseId, (exercise) => ({ ...exercise, sets: exercise.sets.map((set) => set.id === setId ? { ...set, ...patch } : set) }));
}

/** Marks a set done or not done; a done set with a rest duration starts the rest timer. */
export function markSet(draft: WorkoutDraft, exercise: WorkingExercise, set: WorkingSet): WorkoutDraft {
  const rest = Number(exercise.restSeconds);
  const timer = !set.done && rest > 0
    ? { exerciseId: exercise.id, exerciseName: exercise.name, endAt: Date.now() + rest * 1000, total: rest }
    : draft.timer;
  return { ...changeSet(draft, exercise.id, set.id, { done: !set.done }), timer, activeId: exercise.id };
}

/** A removed set and its old neighbours, enough to put it back after other edits. */
export interface RemovedSet {
  exerciseId: number;
  set: WorkingSet;
  index: number;
  before?: number;
  after?: number;
}

export function removeSet(draft: WorkoutDraft, exerciseId: number, setId: number) {
  const sets = draft.exercises.find((exercise) => exercise.id === exerciseId)?.sets ?? [];
  const index = sets.findIndex((set) => set.id === setId);
  if (index < 0) return null;
  const removed: RemovedSet = { exerciseId, set: sets[index], index, before: sets[index - 1]?.id, after: sets[index + 1]?.id };
  return { removed, draft: changeExercise(draft, exerciseId, (exercise) => ({ ...exercise, sets: exercise.sets.filter((set) => set.id !== setId) })) };
}

/** Returns null when the exercise is gone or already full. */
export function restoreSet(draft: WorkoutDraft, { exerciseId, set, index, before, after }: RemovedSet) {
  const exercise = draft.exercises.find((entry) => entry.id === exerciseId);
  if (!exercise || exercise.sets.length >= maxEntries) return null;
  const sets = [...exercise.sets];
  const previous = sets.findIndex((entry) => entry.id === before);
  const following = sets.findIndex((entry) => entry.id === after);
  const at = previous >= 0 ? previous + 1 : following >= 0 ? following : Math.min(index, sets.length);
  // Adding a set after the removal may have taken its number.
  const id = sets.some((entry) => entry.id === set.id) ? nextSet(sets).id : set.id;
  sets.splice(at, 0, { ...set, id });
  return { id, draft: { ...changeExercise(draft, exerciseId, (entry) => ({ ...entry, sets })), activeId: exerciseId } };
}

export function removeExercise(draft: WorkoutDraft, id: number): WorkoutDraft {
  const index = draft.exercises.findIndex((exercise) => exercise.id === id);
  const exercises = draft.exercises.filter((exercise) => exercise.id !== id);
  return {
    ...draft,
    exercises,
    activeId: (exercises[index] ?? exercises.at(-1))?.id,
    timer: draft.timer?.exerciseId === id ? null : draft.timer,
  };
}

export function addExercises(draft: WorkoutDraft, added: { id: number; name: string; muscleGroup: MuscleGroup; isSystem: boolean }[]): WorkoutDraft {
  const exercises = added.map(({ id, name, muscleGroup, isSystem }) => ({ id, name, muscleGroup, isSystem, restSeconds: String(defaultRestSeconds), sets: [nextSet([])] }));
  return { ...draft, activeId: added[0]?.id ?? draft.activeId, exercises: [...draft.exercises, ...exercises].slice(0, maxEntries) };
}

export function adjustRest(draft: WorkoutDraft, offset: number): WorkoutDraft {
  const { timer } = draft;
  const now = Date.now();
  if (!timer || timer.endAt <= now) return draft;
  const seconds = clampRestSeconds((timer.endAt - now) / 1000 + offset);
  return { ...draft, timer: { ...timer, endAt: now + seconds * 1000, total: Math.max(timer.total ?? 0, seconds) } };
}

export function prepareSession(draft: WorkoutDraft) {
  const completed = draft.exercises.flatMap((exercise) => {
    const sets = exercise.sets.filter((set) => set.done);
    return sets.length ? [{ id: exercise.id, sets }] : [];
  });
  return {
    completed,
    ...prepareSessionInput({ name: draft.name.trim(), sessionDate: draft.sessionDate, notes: draft.notes.trim() }, completed),
  };
}
