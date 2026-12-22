import { useMemo, type Dispatch, type SetStateAction } from 'react';
import type { FieldErrors } from '../../api/client';
import type { Exercise } from '../../api/exercises';
import { useSnackbar } from '../../components/feedback/snackbar-context';
import { maxEntries, setErrors } from '../../utils/sessionInput';
import { currentDraft, draftGeneration, updateDraft } from './draftStore';
import {
  addExercises, adjustRest, changeExercise, changeSet, markSet, nextSet, removeExercise, removeSet, restError, restoreSet,
  type WorkoutDraft,
} from './workoutDraft';

export const focusKey = {
  done: (exerciseId: number, setId: number) => `done-${exerciseId}-${setId}`,
  field: (exerciseId: number, setId: number, field: 'weight' | 'reps') => `${field}-${exerciseId}-${setId}`,
  addSet: 'add-set',
  title: 'exercise-title',
  dock: 'dock',
  rest: 'rest',
  invalid: 'invalid',
};

function withoutPath(fields: FieldErrors, path: string) {
  return Object.fromEntries(Object.entries(fields).filter(([key]) => key !== path && !key.startsWith(`${path}.`)));
}

/** Edits to the running workout. Stable for the life of the screen, so memoised rows stay memoised. */
export function useWorkoutActions(key: string, { setFields, setMessage, focus }: {
  setFields: Dispatch<SetStateAction<FieldErrors>>;
  setMessage: (message: string) => void;
  focus: (target: string) => void;
}) {
  const notify = useSnackbar();

  return useMemo(() => {
    const find = (exerciseId: number, setId?: number) => {
      const draft = currentDraft(key);
      const exercise = draft?.exercises.find((entry) => entry.id === exerciseId);
      return { draft, exercise, set: exercise?.sets.find((entry) => entry.id === setId) };
    };
    const clear = (path: string, errors: FieldErrors = {}) => setFields((previous) => ({ ...withoutPath(previous, path), ...errors }));
    const update = (change: (draft: WorkoutDraft) => WorkoutDraft, delay = false) => updateDraft(key, change, { delay });

    return {
      editSet(exerciseId: number, setId: number, field: 'weight' | 'reps', value: string) {
        const { set } = find(exerciseId, setId);
        if (!set) return;
        const path = `exercises.${exerciseId}.sets.${setId}`;
        const fieldPath = `${path}.${field}`;
        const error = setErrors({ ...set, [field]: value }, path)[fieldPath];
        setFields((previous) => {
          if (!set.done && !previous[fieldPath]) return previous;
          if (previous[fieldPath] === error) return previous;
          return { ...withoutPath(previous, fieldPath), ...(error && { [fieldPath]: error }) };
        });
        update((draft) => changeSet(draft, exerciseId, setId, { [field]: value }), true);
      },
      toggleSet(exerciseId: number, setId: number, from: 'row' | 'dock') {
        const { draft, exercise, set } = find(exerciseId, setId);
        if (!draft || !exercise || !set) return;
        const path = `exercises.${exerciseId}.sets.${setId}`;
        const errors = set.done ? {} : setErrors(set, path);
        clear(path, errors);
        if (Object.keys(errors).length) {
          focus(focusKey.field(exerciseId, setId, errors[`${path}.weight`] ? 'weight' : 'reps'));
          return;
        }
        if (!set.done && restError(exercise.restSeconds)) {
          setMessage(`Enter a valid rest duration for ${exercise.name} before marking a set done.`);
          return;
        }
        setMessage('');
        update((previous) => markSet(previous, exercise, set));
        // The row changes shape and the dock button may give way to the rest bar, so focus is placed again.
        if (from === 'row') focus(focusKey.done(exerciseId, setId));
        else focus(!set.done && Number(exercise.restSeconds) > 0 ? focusKey.rest : focusKey.dock);
      },
      addSet(exerciseId: number) {
        const { exercise } = find(exerciseId);
        if (!exercise || exercise.sets.length >= maxEntries) return;
        const added = nextSet(exercise.sets);
        update((draft) => changeExercise(draft, exerciseId, (entry) => ({ ...entry, sets: [...entry.sets, added] })));
        if (exercise.sets.length + 1 >= maxEntries) focus(focusKey.done(exerciseId, added.id));
      },
      removeSet(exerciseId: number, setId: number) {
        const { draft } = find(exerciseId);
        const result = draft && removeSet(draft, exerciseId, setId);
        if (!result) return;
        const { removed } = result;
        const path = `exercises.${exerciseId}.sets.${setId}`;
        let errors: [string, string][] = [];
        setFields((previous) => {
          errors = Object.entries(previous).filter(([name]) => name.startsWith(`${path}.`)).map(([name, message]) => [name.slice(path.length), message]);
          return withoutPath(previous, path);
        });
        update(() => result.draft);
        focus(removed.after !== undefined ? focusKey.done(exerciseId, removed.after) : focusKey.addSet);

        const generation = draftGeneration(key);
        notify(`Set ${removed.index + 1} removed`, 'info', {
          label: 'Undo',
          onClick: () => {
            const current = currentDraft(key);
            if (!current || draftGeneration(key) !== generation) return;
            const restored = restoreSet(current, removed);
            if (!restored) return;
            update(() => restored.draft);
            const restoredPath = `exercises.${exerciseId}.sets.${restored.id}`;
            setFields((previous) => ({ ...previous, ...Object.fromEntries(errors.map(([suffix, message]) => [restoredPath + suffix, message])) }));
            focus(focusKey.done(exerciseId, restored.id));
          },
        });
      },
      setRest(exerciseId: number, restSeconds: string) {
        update((draft) => changeExercise(draft, exerciseId, (entry) => ({ ...entry, restSeconds })));
        setMessage('');
      },
      select(exerciseId: number) {
        update((draft) => draft.activeId === exerciseId ? draft : { ...draft, activeId: exerciseId });
      },
      removeExercise(exerciseId: number) {
        const last = currentDraft(key)?.exercises.length === 1;
        clear(`exercises.${exerciseId}`);
        update((draft) => removeExercise(draft, exerciseId));
        focus(last ? focusKey.dock : focusKey.title);
      },
      addExercises(selection: Exercise[]) {
        update((draft) => addExercises(draft, selection));
      },
      adjustRest(offset: number) {
        update((draft) => adjustRest(draft, offset));
      },
      stopRest() {
        update((draft) => ({ ...draft, timer: null }));
        focus(focusKey.dock);
      },
      editDetails(field: 'name' | 'sessionDate' | 'notes', value: string) {
        clear(field);
        update((draft) => ({ ...draft, [field]: value }), true);
      },
    };
  }, [key, notify, setFields, setMessage, focus]);
}

export type WorkoutActions = ReturnType<typeof useWorkoutActions>;
