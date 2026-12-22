import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { ApiError, type FieldErrors } from '../../api/client';
import { saveSession, type Session } from '../../api/sessions';
import { remapSessionErrors } from '../../utils/sessionInput';
import { currentDraft, flushDrafts, lockDraft, updateDraft } from './draftStore';
import { noCompletedSets, prepareSession, setCounts, type WorkoutDraft } from './workoutDraft';

/** Validates and saves the workout, and brings whatever failed into view. */
export function useFinishWorkout(key: string, { setFields, setMessage, onSaved, onInvalid, onDetailsError }: {
  setFields: Dispatch<SetStateAction<FieldErrors>>;
  setMessage: (message: string) => void;
  onSaved: (draft: WorkoutDraft, session: Session) => void;
  onInvalid: () => void;
  onDetailsError: () => void;
}) {
  const [saving, setSaving] = useState(false);
  // The counts outlive the question, so the dialog keeps its words while it closes.
  const [unfinished, setUnfinished] = useState({ open: false, done: 0, total: 0 });
  const pending = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  function reveal(fields: FieldErrors) {
    if (fields.name || fields.sessionDate || fields.notes) onDetailsError();
    updateDraft(key, (draft) => {
      const invalid = draft.exercises.filter(({ id }) => Object.keys(fields).some((path) => path === `exercises.${id}` || path.startsWith(`exercises.${id}.`)));
      return invalid.length && !invalid.some(({ id }) => id === draft.activeId) ? { ...draft, activeId: invalid[0].id } : draft;
    });
    onInvalid();
  }

  async function finish(leaveOpenSets = false) {
    const draft = currentDraft(key);
    if (pending.current || !draft) return;
    flushDrafts();
    const { input, completed, fields } = prepareSession(draft);
    setFields(fields);
    if (!completed.length || Object.keys(fields).length) {
      setMessage(completed.length ? 'Please check the highlighted fields.' : noCompletedSets);
      reveal(fields);
      return;
    }
    const { done, total } = setCounts(draft);
    if (done < total && !leaveOpenSets) {
      setUnfinished({ open: true, done, total });
      return;
    }
    pending.current = true;
    lockDraft(key, true);
    setSaving(true);
    setMessage('');
    try {
      const session = await saveSession(input);
      onSaved(draft, session);
    } catch (error) {
      lockDraft(key, false);
      if (!mounted.current) return;
      setMessage(error instanceof ApiError ? error.message : 'Could not save your workout. Try again.');
      if (error instanceof ApiError && error.status === 422) {
        const remapped = remapSessionErrors(error.fields, completed);
        setFields(remapped);
        reveal(remapped);
      } else {
        onInvalid();
      }
    } finally {
      lockDraft(key, false);
      pending.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  const keepGoing = () => setUnfinished((previous) => ({ ...previous, open: false }));

  return { saving, finish, unfinished, keepGoing };
}
