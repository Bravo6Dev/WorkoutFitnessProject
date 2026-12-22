import type { FieldErrors } from '../../api/client';
import type { Routine, RoutineExerciseInfo, RoutineInput } from '../../api/routines';
import { remapSessionErrors } from '../../utils/sessionInput';

export const routineLimit = 50;

export interface SetDraft {
  key: number;
  targetWeight: string;
  targetReps: string;
}

export interface ExerciseDraft {
  exercise: RoutineExerciseInfo;
  restSeconds: string;
  sets: SetDraft[];
}

export interface RoutineDraft {
  name: string;
  description: string;
  exercises: ExerciseDraft[];
}

export function createDraft(routine?: Routine): RoutineDraft {
  return {
    name: routine?.name ?? '',
    description: routine?.description ?? '',
    exercises: routine?.exercises.map(({ exercise, restSeconds, sets }) => ({
      exercise,
      restSeconds: String(restSeconds),
      sets: sets.map(({ position, targetWeight, targetReps }) => ({
        key: position,
        targetWeight: String(targetWeight),
        targetReps: String(targetReps),
      })),
    })) ?? [],
  };
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const destination = index + direction;
  if (destination < 0 || destination >= items.length) return items;
  const next = [...items];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

export function insertAt<T>(items: T[], index: number, item: T) {
  return [...items.slice(0, index), item, ...items.slice(index)];
}

/** Errors arrive by position. Keying them by exercise and set keeps them on their rows through moves and removals. */
export function keyedErrors(errors: FieldErrors, exercises: ExerciseDraft[]) {
  return remapSessionErrors(errors, exercises.map(({ exercise, sets }) => ({
    id: exercise.id,
    sets: sets.map(({ key }) => ({ id: key, weight: '', reps: '' })),
  })));
}

/** Comparable form of what a draft would save, ignoring the keys that only identify rows on screen. */
export function draftSnapshot(draft: RoutineDraft) {
  return JSON.stringify(draft, (name, value: unknown) => name === 'key' ? undefined : value);
}

export function trimText(value: string) {
  return value.replace(/^[\p{White_Space}\uFEFF]+|[\p{White_Space}\uFEFF]+$/gu, '');
}

function validInteger(value: string, min: number, max: number) {
  return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;
}

export function prepareRoutine(draft: RoutineDraft): { body: RoutineInput; errors?: never } | { body?: never; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = trimText(draft.name);
  const description = trimText(draft.description);
  if (!name) errors.name = 'This field is required.';
  else if (name.includes('\0')) errors.name = 'Enter valid text.';
  else if ([...name].length < 2 || [...name].length > 100) errors.name = 'Enter 2 to 100 characters.';
  if (description.includes('\0')) errors.description = 'Enter valid text.';
  else if ([...description].length > 1000) errors.description = 'Enter up to 1000 characters.';

  if (!draft.exercises.length || draft.exercises.length > routineLimit) errors.exercises = 'Enter 1 to 50 exercises.';
  const seen = new Set<number>();
  const exercises = draft.exercises.map(({ exercise, restSeconds, sets }, index) => {
    const path = `exercises.${index}`;
    if (exercise.deleted) errors[`${path}.exerciseId`] = 'This exercise is not available.';
    else if (seen.has(exercise.id)) errors[`${path}.exerciseId`] = 'This exercise is already in the routine.';
    seen.add(exercise.id);

    const rest = restSeconds.trim();
    if (!validInteger(rest, 0, 600)) errors[`${path}.restSeconds`] = 'Enter a whole number from 0 to 600.';
    if (!sets.length || sets.length > routineLimit) errors[`${path}.sets`] = 'Enter 1 to 50 sets.';

    return {
      exerciseId: exercise.id,
      restSeconds: Number(rest),
      sets: sets.map(({ targetWeight, targetReps }, setIndex) => {
        const setPath = `${path}.sets.${setIndex}`;
        const weight = targetWeight.trim().replace(',', '.');
        const reps = targetReps.trim();
        if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(weight) || Number(weight) > 1000) {
          errors[`${setPath}.targetWeight`] = 'Enter a number from 0 to 1000 with up to two decimal places.';
        }
        if (!validInteger(reps, 1, 100)) errors[`${setPath}.targetReps`] = 'Enter a whole number from 1 to 100.';
        return { targetWeight: Number(weight), targetReps: Number(reps) };
      }),
    };
  });

  return Object.keys(errors).length ? { errors } : { body: { name, description, exercises } };
}
