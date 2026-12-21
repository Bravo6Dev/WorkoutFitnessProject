import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError, type FieldErrors } from '../../../api/client';
import { updateSession, type Session } from '../../../api/sessions';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { BackLink } from '../../../components/BackLink';
import { useErrorFocus } from '../../../components/forms/useErrorFocus';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { SessionExercisePicker } from '../../../components/session/SessionExercisePicker';
import { localToday, maxEntries, remapSessionErrors } from '../../../utils/sessionInput';
import type { Exercise } from '../../library';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { SessionExerciseEditor } from '../components/SessionExerciseEditor';
import { useSession } from '../hooks/useHistoryQuery';
import { createSessionDraft, moveItem, prepareSessionUpdate, type SessionExerciseDraft } from '../utils/sessionDraft';

type Removal = { exercise: SessionExerciseDraft; setId?: number };

export function SessionEditScreen() {
  const { id = '' } = useParams();
  return <SessionEdit key={id} id={id} />;
}

function SessionEdit({ id }: { id: string }) {
  const { data: session, error, retry } = useSession(id);

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Edit workout" />
      {session ? <SessionForm session={session} /> : (
        <>
          <HistoryLoadState error={error} retry={retry} label="Loading workout to edit" />
          <BackLink to="/history">Back to history</BackLink>
        </>
      )}
    </Stack>
  );
}

function SessionForm({ session }: { session: Session }) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const [draft, setDraft] = useState(() => createSessionDraft(session));
  const [fields, setFields] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [selection, setSelection] = useState<Exercise[] | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);
  const requestPending = useRef(false);
  const focusError = useErrorFocus(saving);
  const active = useRef(false);
  const detailPath = `/history/${session.id}`;
  const remaining = maxEntries - draft.exercises.length;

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

  function changeSets(id: number, sets: SessionExerciseDraft['sets'], path?: string) {
    setDraft((previous) => ({
      ...previous,
      exercises: previous.exercises.map((entry) => entry.id === id ? { ...entry, sets } : entry),
    }));
    if (path) clearError(path);
  }

  function remove() {
    if (!removal) return;
    const { exercise, setId } = removal;
    const path = `exercises.${exercise.id}`;
    if (setId === undefined) {
      setDraft((previous) => ({ ...previous, exercises: previous.exercises.filter(({ id }) => id !== exercise.id) }));
      clearError(path);
    } else {
      changeSets(exercise.id, exercise.sets.filter(({ id }) => id !== setId), `${path}.sets.${setId}`);
    }
    setRemoval(null);
  }

  function addExercises() {
    if (!selection) return;
    const exercises = selection.map(({ id, name, muscleGroup }) => ({
      id, name, muscleGroup, deleted: false, sets: [{ id: 1, weight: '', reps: '' }],
    }));
    setDraft((previous) => ({ ...previous, exercises: [...previous.exercises, ...exercises] }));
    setFields((previous) => ({ ...previous, exercises: '' }));
    setMessage('');
    setSelection(null);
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

  return (
    <Stack component="form" noValidate onSubmit={(event) => void save(event)} spacing={2.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Workout name" required fullWidth value={draft.name} disabled={saving}
          error={!!fields.name} helperText={fields.name} onChange={(event) => changeText('name', event.target.value)} />
        <TextField label="Workout date" type="date" required value={draft.sessionDate} disabled={saving}
          error={!!fields.sessionDate} helperText={fields.sessionDate} onChange={(event) => changeText('sessionDate', event.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: localToday() } }} sx={{ minWidth: { sm: 190 } }} />
      </Stack>
      <TextField label="Notes" multiline minRows={2} value={draft.notes} disabled={saving}
        error={!!fields.notes} helperText={fields.notes} onChange={(event) => changeText('notes', event.target.value)} />
      {draft.exercises.length === 0 && <EmptyState message="Add an exercise with at least one set to save this workout." />}
      {draft.exercises.map((exercise, index) => (
        <SessionExerciseEditor key={exercise.id} exercise={exercise} index={index} count={draft.exercises.length} fields={fields} disabled={saving}
          onChange={(sets, path) => changeSets(exercise.id, sets, path)}
          onMove={(offset) => setDraft((previous) => ({ ...previous, exercises: moveItem(previous.exercises, index, offset) }))}
          onRemove={() => setRemoval({ exercise })}
          onRemoveSet={(setId) => setRemoval({ exercise, setId })} />
      ))}
      <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" gap={1}>
        <Button variant="outlined" disabled={saving || remaining === 0} onClick={() => setSelection([])}>Add exercises</Button>
        {remaining === 0 && <Typography variant="caption" color="text.secondary">50-exercise limit reached</Typography>}
      </Stack>
      {fields.exercises && <Alert severity="error">{fields.exercises}</Alert>}
      {message && <Alert severity="error">{message}</Alert>}
      <Stack direction="row" gap={1}>
        <Button type="submit" variant="contained" loading={saving}>Save changes</Button>
        <Button component={Link} to={detailPath} disabled={saving}>Cancel</Button>
      </Stack>
      <SessionExercisePicker selection={selection} excludedIds={draft.exercises.map(({ id }) => id)}
        onSelectionChange={setSelection} onAdd={addExercises} />
      <ConfirmDialog open={removal !== null} title={removal?.setId === undefined ? 'Remove this exercise?' : 'Remove this set?'}
        description="The logged values will be removed from this workout when you save."
        confirmLabel="Remove" onCancel={() => setRemoval(null)} onConfirm={remove} />
    </Stack>
  );
}
