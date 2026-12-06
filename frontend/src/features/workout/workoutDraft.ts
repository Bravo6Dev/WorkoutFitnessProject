import type { FieldErrors } from '../../api/client';
import type { MuscleGroup } from '../../api/muscleGroups';
import type { Routine } from '../../api/routines';
import type { SessionInput } from '../../api/sessions';

export const maxEntries = 50;
export const noCompletedSets = 'Complete at least one set before finishing the workout.';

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

export function localToday() {
  const today = new Date();
  return [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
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

export function textLength(value: string) {
  return [...value].length;
}

export function restError(value: string) {
  return !/^\d+$/.test(value) || Number(value) > 600 ? 'Enter a whole number from 0 to 600.' : undefined;
}

export function setErrors(set: WorkingSet, path: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(set.weight) || Number(set.weight) > 1000) {
    errors[`${path}.weight`] = 'Enter 0 to 1000 with up to two decimal places.';
  }
  if (!/^\d+$/.test(set.reps) || Number(set.reps) < 1 || Number(set.reps) > 100) {
    errors[`${path}.reps`] = 'Enter a whole number from 1 to 100.';
  }
  return errors;
}

export function prepareSession(draft: WorkoutDraft) {
  const completed = draft.exercises.flatMap((exercise) => {
    const sets = exercise.sets.filter((set) => set.done);
    return sets.length ? [{ id: exercise.id, sets }] : [];
  });
  const input: SessionInput = { name: draft.name.trim(), sessionDate: draft.sessionDate, notes: draft.notes.trim(), exercises: [] };
  const fields: FieldErrors = {};
  const nameLength = textLength(input.name);
  if (nameLength < 2 || nameLength > 100) fields.name = 'Enter 2 to 100 characters.';
  const parsedDate = new Date(`${input.sessionDate}T00:00:00Z`);
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(input.sessionDate) || !Number.isFinite(parsedDate.valueOf())
    || parsedDate.toISOString().slice(0, 10) !== input.sessionDate || input.sessionDate > localToday()) {
    fields.sessionDate = 'Enter a valid date that is today or earlier.';
  }
  if (textLength(input.notes) > 1000) fields.notes = 'Enter up to 1000 characters.';
  for (const exercise of completed) {
    const sets = exercise.sets.map((set) => {
      Object.assign(fields, setErrors(set, `exercises.${exercise.id}.sets.${set.id}`));
      return { weight: Number(set.weight), reps: Number(set.reps) };
    });
    input.exercises.push({ exerciseId: exercise.id, sets });
  }
  return { completed, input, fields };
}

export function remapSessionErrors(fields: FieldErrors, completed: ReturnType<typeof prepareSession>['completed']): FieldErrors {
  return Object.fromEntries(Object.entries(fields).map(([path, message]) => {
    const parts = path.split('.');
    if (parts[0] === 'exercises' && parts.length > 1) {
      const exercise = completed[Number(parts[1])];
      if (exercise) {
        parts[1] = String(exercise.id);
        if (parts[2] === 'sets' && parts.length > 3) {
          const set = exercise.sets[Number(parts[3])];
          if (set) parts[3] = String(set.id);
        }
      }
    }
    return [parts.join('.'), message];
  }));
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
