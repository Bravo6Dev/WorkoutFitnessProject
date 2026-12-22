import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, type FieldErrors } from '../../../api/client';
import { updateSession, type Session } from '../../../api/sessions';
import { useErrorFocus } from '../../../components/forms/useErrorFocus';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useFocusRequest } from '../../../components/useFocusRequest';
import { maxEntries, remapSessionErrors } from '../../../utils/sessionInput';
import type { Exercise } from '../../library';
import { createSessionDraft, moveItem, prepareSessionUpdate, sessionSnapshot, type SessionExerciseDraft, type SessionSetDraft } from '../utils/sessionDraft';

export function useSessionEditor(session: Session) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const requestFocus = useFocusRequest();
  const [draft, setDraft] = useState(() => createSessionDraft(session));
  const [initial] = useState(() => sessionSnapshot(draft));
  const [fields, setFields] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [saving, setSaving] = useState(false);
  const [selection, setSelection] = useState<Exercise[] | null>(null);
  const [removal, setRemoval] = useState<SessionExerciseDraft | null>(null);
  const requestPending = useRef(false);
  const focusError = useErrorFocus(saving);
  const active = useRef(false);
  // Counts down, so a new set never takes the id of a saved or removed one.
  const setId = useRef(0);
  const detailPath = `/history/${session.id}`;

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function clearError(path: string) {
    setFields((previous) => Object.fromEntries(Object.entries(previous).filter(([key]) => key !== path && !key.startsWith(`${path}.`))));
    setMessage('');
  }

  function changeText(key: 'name' | 'sessionDate' | 'notes', value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    clearError(key);
  }

  function updateExercises(change: (exercises: SessionExerciseDraft[]) => SessionExerciseDraft[]) {
    setDraft((previous) => ({ ...previous, exercises: change(previous.exercises) }));
    setMessage('');
  }

  function updateSets(exerciseId: number, change: (sets: SessionSetDraft[]) => SessionSetDraft[]) {
    updateExercises((exercises) => exercises.map((entry) => entry.id === exerciseId ? { ...entry, sets: change(entry.sets) } : entry));
  }

  function editSet(exerciseId: number, id: number, field: 'weight' | 'reps', value: string) {
    updateSets(exerciseId, (sets) => sets.map((set) => set.id === id ? { ...set, [field]: value } : set));
    clearError(`exercises.${exerciseId}.sets.${id}.${field}`);
  }

  function addSet(exerciseId: number) {
    const id = --setId.current;
    updateSets(exerciseId, (sets) => [...sets, { id, weight: '', reps: '' }]);
    clearError(`exercises.${exerciseId}.sets`);
  }

  function moveSet(exercise: SessionExerciseDraft, index: number, direction: -1 | 1) {
    updateSets(exercise.id, (sets) => moveItem(sets, index, direction));
    setAnnouncement(`${exercise.name} set moved to position ${index + direction + 1} of ${exercise.sets.length}.`);
    requestFocus(`set-menu-${exercise.id}-${exercise.sets[index].id}`);
  }

  /** Does nothing once the exercise is gone or the set is already back. */
  function restoreSet(exerciseId: number, set: SessionSetDraft, index: number) {
    if (requestPending.current) return;
    updateSets(exerciseId, (sets) => sets.length >= maxEntries || sets.some(({ id }) => id === set.id)
      ? sets : [...sets.slice(0, index), set, ...sets.slice(index)]);
    requestFocus(`set-remove-${exerciseId}-${set.id}`);
  }

  function removeSet({ id: exerciseId, sets }: SessionExerciseDraft, index: number) {
    if (sets.length <= 1) return;
    const removed = sets[index];
    updateSets(exerciseId, (current) => current.filter(({ id }) => id !== removed.id));
    clearError(`exercises.${exerciseId}.sets.${removed.id}`);
    // With one set left its remove button is disabled and cannot take focus.
    const neighbour = sets[index + 1] ?? sets[index - 1];
    requestFocus(sets.length > 2 ? `set-remove-${exerciseId}-${neighbour.id}` : `add-set-${exerciseId}`);
    notify(`Set ${index + 1} removed`, 'info', { label: 'Undo', onClick: () => restoreSet(exerciseId, removed, index) });
  }

  function moveExercise(index: number, direction: -1 | 1) {
    const { id, name } = draft.exercises[index];
    updateExercises((exercises) => moveItem(exercises, index, direction));
    setAnnouncement(`${name} moved to position ${index + direction + 1} of ${draft.exercises.length}.`);
    requestFocus(`exercise-menu-${id}`);
  }

  function removeExercise() {
    if (!removal) return;
    const index = draft.exercises.findIndex(({ id }) => id === removal.id);
    const neighbour = draft.exercises[index + 1] ?? draft.exercises[index - 1];
    updateExercises((exercises) => exercises.filter(({ id }) => id !== removal.id));
    clearError(`exercises.${removal.id}`);
    setRemoval(null);
    requestFocus(neighbour ? `exercise-menu-${neighbour.id}` : 'add-exercises');
  }

  function addExercises() {
    if (!selection) return;
    const added = selection.map(({ id, name, muscleGroup, isSystem }) => ({
      id, name, muscleGroup, isSystem, deleted: false, sets: [{ id: --setId.current, weight: '', reps: '' }],
    }));
    updateExercises((exercises) => [...exercises, ...added]);
    setFields((previous) => ({ ...previous, exercises: '' }));
    setSelection(null);
    if (added.length) requestFocus(`exercise-menu-${added[0].id}`);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestPending.current || selection || removal) return;
    const form = event.currentTarget;
    const { input, fields: invalid } = prepareSessionUpdate(draft);
    setFields(invalid);
    setMessage('');
    if (Object.keys(invalid).length > 0) {
      setMessage('Please check the highlighted fields.');
      focusError(form);
      return;
    }

    requestPending.current = true;
    setSaving(true);
    try {
      await updateSession(session.id, input);
      notify('Workout updated');
      if (active.current) navigate(detailPath, { replace: true });
    } catch (error) {
      if (!active.current) return;
      focusError(form);
      setMessage(error instanceof ApiError ? error.message : 'Could not save your changes. Try again.');
      if (error instanceof ApiError) setFields(remapSessionErrors(error.fields, draft.exercises));
    } finally {
      requestPending.current = false;
      if (active.current) setSaving(false);
    }
  }

  return {
    draft, fields, message, announcement, saving, selection, setSelection, removal, setRemoval, detailPath,
    changeText, editSet, addSet, moveSet, removeSet, moveExercise, removeExercise, addExercises, save,
    changed: () => sessionSnapshot(draft) !== initial,
  };
}

export type SessionEditor = ReturnType<typeof useSessionEditor>;
