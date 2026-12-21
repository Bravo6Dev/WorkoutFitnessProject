import type { MuscleGroup } from '../../api/muscleGroups';
import type { Routine } from '../../api/routines';
import { localToday, prepareSessionInput } from '../../utils/sessionInput';

export const noCompletedSets = 'Complete at least one set before finishing the workout.';
export const maxRestSeconds = 600;

export function clampRestSeconds(seconds: number) {
  return Math.min(maxRestSeconds, Math.max(0, seconds));
}

export function restSecondsLeft(endAt: number) {
  return clampRestSeconds(Math.ceil((endAt - Date.now()) / 1000));
}

export function formatClock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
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
}

export interface RestTimer {
  exerciseId: number;
  exerciseName: string;
  endAt: number;
}

export interface WorkoutDraft {
  name: string;
  sessionDate: string;
  notes: string;
  exercises: WorkingExercise[];
  timer: RestTimer | null;
}

export function newDraft(routine?: Routine): WorkoutDraft {
  return {
    name: routine?.name ?? 'Workout',
    sessionDate: localToday(),
    notes: '',
    exercises: routine?.exercises.map(({ exercise, restSeconds, sets }) => ({
      id: exercise.id, name: exercise.name, muscleGroup: exercise.muscleGroup, restSeconds: String(restSeconds),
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

export function draftKey(owner: number) {
  return `workout.active.v1.${owner}`;
}

export function readDraft(key: string): WorkoutDraft | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as WorkoutDraft | null;
  } catch {
    return null;
  }
}
