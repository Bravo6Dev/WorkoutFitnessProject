import type { Session } from '../../../api/sessions';
import { maxEntries, prepareSessionInput } from '../../../utils/sessionInput';

export interface SessionSetDraft {
  id: number;
  weight: string;
  reps: string;
}

export interface SessionExerciseDraft {
  id: number;
  name: string;
  muscleGroup: Session['exercises'][number]['exercise']['muscleGroup'];
  deleted: boolean;
  isSystem: boolean;
  sets: SessionSetDraft[];
}

export function createSessionDraft(session: Session) {
  return {
    name: session.name,
    sessionDate: session.sessionDate,
    notes: session.notes ?? '',
    exercises: session.exercises.map(({ exercise, sets }): SessionExerciseDraft => ({
      id: exercise.id, name: exercise.name, muscleGroup: exercise.muscleGroup, deleted: exercise.deleted, isSystem: exercise.isSystem,
      sets: sets.map(({ id, weight, reps }) => ({ id, weight: String(weight), reps: String(reps) })),
    })),
  };
}

/** Comparable form of what a draft would save, ignoring the ids that only identify set rows on screen. */
export function sessionSnapshot({ name, sessionDate, notes, exercises }: ReturnType<typeof createSessionDraft>) {
  return JSON.stringify([name, sessionDate, notes, exercises.map(({ id, sets }) => [id, sets.map(({ weight, reps }) => [weight, reps])])]);
}

export function prepareSessionUpdate({ name, sessionDate, notes, exercises }: ReturnType<typeof createSessionDraft>) {
  const trimText = (value: string) => value.replace(/^[\p{White_Space}\uFEFF]+|[\p{White_Space}\uFEFF]+$/gu, '');
  const { input, fields } = prepareSessionInput({ name: trimText(name), sessionDate, notes: trimText(notes) }, exercises);

  if (input.name.includes('\0')) fields.name = 'Enter valid text.';
  if (input.notes.includes('\0')) fields.notes = 'Enter valid text.';
  if (exercises.length < 1 || exercises.length > maxEntries) fields.exercises = 'Include 1 to 50 exercises.';
  const seen = new Set<number>();
  for (const exercise of exercises) {
    const path = `exercises.${exercise.id}`;
    if (seen.has(exercise.id)) fields[`${path}.exerciseId`] = 'This exercise is already included.';
    seen.add(exercise.id);
    if (exercise.sets.length < 1 || exercise.sets.length > maxEntries) fields[`${path}.sets`] = 'Include 1 to 50 sets.';
  }
  return { input, fields };
}

export function moveItem<T>(items: T[], index: number, offset: -1 | 1) {
  const target = index + offset;
  if (target < 0 || target >= items.length) return items;
  const ordered = [...items];
  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  return ordered;
}
