import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, type FieldErrors } from '../../../api/client';
import type { Exercise } from '../../../api/exercises';
import { saveRoutine, type Routine } from '../../../api/routines';
import { useErrorFocus } from '../../../components/forms/useErrorFocus';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useFocusRequest } from '../../../components/useFocusRequest';
import type { EditorActions } from '../components/RoutineExerciseEditor';
import { createDraft, draftSnapshot, insertAt, keyedErrors, moveItem, prepareRoutine, routineLimit, type ExerciseDraft, type SetDraft } from '../routineDraft';

export function useRoutineEditor(routine?: Routine) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const requestFocus = useFocusRequest();
  const [draft, setDraft] = useState(() => createDraft(routine));
  const [initial] = useState(() => draftSnapshot(draft));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const focusError = useErrorFocus(pending);
  const setKey = useRef(0);

  function clearError(field: string) {
    setErrors((previous) => ({ ...previous, [field]: '' }));
    setMessage('');
  }

  function updateExercises(change: (exercises: ExerciseDraft[]) => ExerciseDraft[]) {
    setDraft((previous) => ({ ...previous, exercises: change(previous.exercises) }));
    setMessage('');
  }

  function updateExercise(exerciseId: number, change: (entry: ExerciseDraft) => ExerciseDraft) {
    updateExercises((exercises) => exercises.map((entry) => entry.exercise.id === exerciseId ? change(entry) : entry));
  }

  const find = (exerciseId: number) => draft.exercises.findIndex(({ exercise }) => exercise.id === exerciseId);

  /** Does nothing once the exercise is gone or the set is already back. */
  function restoreSet(exerciseId: number, set: SetDraft, index: number) {
    if (submitting.current) return;
    updateExercise(exerciseId, (entry) => entry.sets.length >= routineLimit || entry.sets.some(({ key }) => key === set.key)
      ? entry : { ...entry, sets: insertAt(entry.sets, index, set) });
    requestFocus(`set-remove-${exerciseId}-${set.key}`);
  }

  function restoreExercise(removed: ExerciseDraft, index: number) {
    if (submitting.current) return;
    const { id } = removed.exercise;
    updateExercises((exercises) => exercises.length >= routineLimit || exercises.some(({ exercise }) => exercise.id === id)
      ? exercises : insertAt(exercises, index, removed));
    requestFocus(`exercise-menu-${id}`);
  }

  const actions: EditorActions = {
    editRest(exerciseId, value) {
      updateExercise(exerciseId, (entry) => ({ ...entry, restSeconds: value }));
      clearError(`exercises.${exerciseId}.restSeconds`);
    },
    editSet(exerciseId, key, field, value) {
      updateExercise(exerciseId, (entry) => ({ ...entry, sets: entry.sets.map((set) => set.key === key ? { ...set, [field]: value } : set) }));
      clearError(`exercises.${exerciseId}.sets.${key}.${field}`);
    },
    addSet(exerciseId) {
      const key = --setKey.current;
      updateExercise(exerciseId, (entry) => {
        const previous = entry.sets.at(-1);
        return { ...entry, sets: [...entry.sets, { targetWeight: previous?.targetWeight ?? '0', targetReps: previous?.targetReps ?? '', key }] };
      });
      clearError(`exercises.${exerciseId}.sets`);
    },
    moveSet(exerciseId, key, direction) {
      const { exercise, sets } = draft.exercises[find(exerciseId)];
      const index = sets.findIndex((set) => set.key === key);
      updateExercise(exerciseId, (entry) => ({ ...entry, sets: moveItem(entry.sets, index, direction) }));
      setAnnouncement(`${exercise.name} set moved to position ${index + direction + 1} of ${sets.length}.`);
      requestFocus(`set-menu-${exerciseId}-${key}`);
    },
    removeSet(exerciseId, key) {
      const { sets } = draft.exercises[find(exerciseId)];
      const index = sets.findIndex((set) => set.key === key);
      if (sets.length === 1 || index < 0) return;
      const removed = sets[index];
      updateExercise(exerciseId, (entry) => ({ ...entry, sets: entry.sets.filter((set) => set.key !== key) }));
      // With one set left its remove button is disabled and cannot take focus.
      const neighbour = sets[index + 1] ?? sets[index - 1];
      requestFocus(sets.length > 2 ? `set-remove-${exerciseId}-${neighbour.key}` : `add-set-${exerciseId}`);
      notify(`Set ${index + 1} removed`, 'info', { label: 'Undo', onClick: () => restoreSet(exerciseId, removed, index) });
    },
    moveExercise(exerciseId, direction) {
      const index = find(exerciseId);
      updateExercises((exercises) => moveItem(exercises, index, direction));
      setAnnouncement(`${draft.exercises[index].exercise.name} moved to position ${index + direction + 1} of ${draft.exercises.length}.`);
      requestFocus(`exercise-menu-${exerciseId}`);
    },
    removeExercise(exerciseId) {
      const index = find(exerciseId);
      const removed = draft.exercises[index];
      updateExercises((exercises) => exercises.filter(({ exercise }) => exercise.id !== exerciseId));
      const neighbour = draft.exercises[index + 1] ?? draft.exercises[index - 1];
      requestFocus(neighbour ? `exercise-menu-${neighbour.exercise.id}` : 'add-exercises');
      notify(`${removed.exercise.name} removed`, 'info', { label: 'Undo', onClick: () => restoreExercise(removed, index) });
    },
  };

  function addExercises(selected: Exercise[]) {
    updateExercises((exercises) => [...exercises, ...selected.map(({ id, name, muscleGroup, isSystem }) => ({
      exercise: { id, name, muscleGroup, isSystem, deleted: false },
      restSeconds: '120',
      sets: [{ key: --setKey.current, targetWeight: '0', targetReps: '' }],
    }))]);
    clearError('exercises');
    requestFocus(`exercise-menu-${selected[0].id}`);
  }

  function editText(field: 'name' | 'description', value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    clearError(field);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const submitted = draft.exercises;
    const { body, errors: invalid } = prepareRoutine(draft);
    setErrors(keyedErrors(invalid ?? {}, submitted));
    setMessage('');
    if (!body) {
      setMessage('Please check the highlighted fields.');
      focusError(form);
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      const saved = await saveRoutine(body, routine?.id);
      notify(routine ? 'Routine updated' : 'Routine created');
      navigate(`/routines/${saved.id}`, { replace: true });
    } catch (failure) {
      focusError(form);
      if (failure instanceof ApiError) {
        setErrors(keyedErrors(failure.fields, submitted));
        setMessage(failure.message);
      } else {
        setMessage('Could not save the routine. Try again.');
      }
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return {
    draft, errors, message, announcement, pending, actions, addExercises, editText, submit,
    changed: () => draftSnapshot(draft) !== initial,
  };
}
