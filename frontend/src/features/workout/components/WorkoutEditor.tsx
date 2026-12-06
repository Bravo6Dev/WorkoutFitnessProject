import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ApiError, type FieldErrors } from '../../../api/client';
import { saveSession } from '../../../api/sessions';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { ExercisePicker, type Exercise } from '../../library';
import { localToday, maxEntries, nextSet, noCompletedSets, prepareSession, remapSessionErrors, restError, setErrors, textLength, type WorkingExercise, type WorkingSet, type WorkoutDraft } from '../workoutDraft';
import { RestBoard } from './RestBoard';
import { WorkoutExercise } from './WorkoutExercise';

type ConfirmAction = { kind: 'cancel' } | { kind: 'exercise'; exerciseId: number } | { kind: 'set'; exerciseId: number; setId: number };

export function WorkoutEditor({ draft, onChange, onSaved }: {
  draft: WorkoutDraft;
  onChange: (draft: WorkoutDraft | null) => void;
  onSaved: (draft: WorkoutDraft) => void;
}) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const [fields, setFields] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [selection, setSelection] = useState<Exercise[] | null>(null);
  const active = useRef(false);
  const requestPending = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  function replaceErrors(path: string, errors: FieldErrors = {}) {
    setFields((previous) => ({
      ...Object.fromEntries(Object.entries(previous).filter(([key]) => key !== path && !key.startsWith(`${path}.`))),
      ...errors,
    }));
  }

  function updateExercise(id: number, update: (exercise: WorkingExercise) => WorkingExercise, timer = draft.timer) {
    onChange({ ...draft, timer, exercises: draft.exercises.map((exercise) => exercise.id === id ? update(exercise) : exercise) });
  }

  function editSet(exercise: WorkingExercise, setId: number, field: 'weight' | 'reps', value: string) {
    const path = `exercises.${exercise.id}.sets.${setId}`;
    const set = exercise.sets.find(({ id }) => id === setId);
    if (!set) return;
    const updated = { ...set, [field]: value };
    const fieldPath = `${path}.${field}`;
    if (updated.done || fields[fieldPath]) {
      const error = setErrors(updated, path)[fieldPath];
      replaceErrors(fieldPath, error ? { [fieldPath]: error } : {});
    }
    updateExercise(exercise.id, (entry) => ({ ...entry, sets: entry.sets.map((set) => set.id === setId ? updated : set) }));
  }

  function toggleDone(exercise: WorkingExercise, set: WorkingSet) {
    const path = `exercises.${exercise.id}.sets.${set.id}`;
    const errors = set.done ? {} : setErrors(set, path);
    replaceErrors(path, errors);
    if (Object.keys(errors).length > 0) return;
    if (!set.done && restError(exercise.restSeconds)) {
      setMessage(`Enter a valid rest duration for ${exercise.name} before marking a set done.`);
      return;
    }
    setMessage('');
    const duration = Number(exercise.restSeconds);
    const timer = !set.done && duration > 0
      ? { exerciseId: exercise.id, exerciseName: exercise.name, endAt: Date.now() + duration * 1000 }
      : draft.timer;
    updateExercise(exercise.id, (entry) => ({ ...entry, sets: entry.sets.map((row) => row.id === set.id ? { ...row, done: !set.done } : row) }), timer);
  }

  function confirmRemoval() {
    if (!confirm) return;
    if (confirm.kind === 'cancel') {
      onChange(null);
      navigate('/', { replace: true });
    } else if (confirm.kind === 'exercise') {
      replaceErrors(`exercises.${confirm.exerciseId}`);
      onChange({
        ...draft,
        exercises: draft.exercises.filter(({ id }) => id !== confirm.exerciseId),
        timer: draft.timer?.exerciseId === confirm.exerciseId ? null : draft.timer,
      });
    } else {
      replaceErrors(`exercises.${confirm.exerciseId}.sets.${confirm.setId}`);
      updateExercise(confirm.exerciseId, (entry) => ({ ...entry, sets: entry.sets.filter(({ id }) => id !== confirm.setId) }));
    }
    setConfirm(null);
  }

  function addExercises() {
    if (!selection) return;
    const exercises = selection.map(({ id, name, muscleGroup }) => ({ id, name, muscleGroup, restSeconds: '120', sets: [nextSet([])] }));
    onChange({ ...draft, exercises: [...draft.exercises, ...exercises].slice(0, maxEntries) });
    setSelection(null);
  }

  async function finish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestPending.current) return;
    const { input, completed, fields } = prepareSession(draft);
    setFields(fields);
    if (completed.length === 0 || Object.keys(fields).length > 0) {
      setMessage(completed.length === 0 ? noCompletedSets : 'Please check the highlighted fields.');
      return;
    }
    requestPending.current = true;
    setSaving(true);
    setMessage('');
    try {
      const session = await saveSession(input);
      onSaved(draft);
      notify('Workout saved');
      if (active.current) navigate(`/history/${session.id}`, { replace: true });
    } catch (error) {
      if (!active.current) return;
      setMessage(error instanceof ApiError ? error.message : 'Could not save your workout. Try again.');
      if (error instanceof ApiError && error.status === 422) {
        setFields(remapSessionErrors(error.fields, completed));
      }
    } finally {
      requestPending.current = false;
      if (active.current) setSaving(false);
    }
  }

  const remainingSlots = maxEntries - draft.exercises.length;
  const discard = confirm?.kind === 'cancel';
  const title = discard ? 'Discard this workout?' : confirm?.kind === 'exercise' ? 'Remove this exercise?' : 'Remove this set?';
  return (
    <Stack component="form" noValidate onSubmit={(event) => void finish(event)} spacing={2.5}>
      <PageHeader title="Workout" />
      <Stack component="header" spacing={2}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="Workout name" required fullWidth disabled={saving} value={draft.name} error={!!fields.name} helperText={fields.name}
            onChange={(event) => { replaceErrors('name'); onChange({ ...draft, name: event.target.value }); }} />
          <TextField label="Workout date" type="date" required disabled={saving} value={draft.sessionDate} error={!!fields.sessionDate} helperText={fields.sessionDate}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: localToday() } }}
            onChange={(event) => { replaceErrors('sessionDate'); onChange({ ...draft, sessionDate: event.target.value }); }} sx={{ minWidth: { sm: 190 } }} />
        </Stack>
        <TextField label="Notes" multiline minRows={2} disabled={saving} value={draft.notes} error={!!fields.notes}
          helperText={`${fields.notes ? `${fields.notes} ` : ''}${textLength(draft.notes.trim())} / 1000`}
          onChange={(event) => { replaceErrors('notes'); onChange({ ...draft, notes: event.target.value }); }} />
      </Stack>
      {draft.exercises.length === 0 && <EmptyState message="Add an exercise to begin logging sets." />}
      {draft.exercises.map((exercise) => (
        <WorkoutExercise key={exercise.id} exercise={exercise} fields={fields} disabled={saving}
          onRest={(restSeconds) => updateExercise(exercise.id, (entry) => ({ ...entry, restSeconds }))}
          onSet={(id, field, value) => editSet(exercise, id, field, value)} onDone={(set) => toggleDone(exercise, set)}
          onAddSet={() => updateExercise(exercise.id, (entry) => ({ ...entry, sets: [...entry.sets, nextSet(entry.sets)] }))}
          onRemoveSet={(setId) => setConfirm({ kind: 'set', exerciseId: exercise.id, setId })}
          onRemove={() => setConfirm({ kind: 'exercise', exerciseId: exercise.id })} />
      ))}
      <Stack direction="row" alignItems="center" gap={1}>
        <Button variant="outlined" disabled={saving || remainingSlots === 0} onClick={() => setSelection([])}>Add exercises</Button>
        {remainingSlots === 0 && <Typography variant="caption" color="text.secondary">50-exercise limit reached</Typography>}
      </Stack>
      {(message || fields.exercises) && <Alert severity="error">{fields.exercises || message}</Alert>}
      <Stack direction="row" gap={1}>
        <Button type="submit" variant="contained" loading={saving}>Finish workout</Button>
        <Button color="error" disabled={saving} onClick={() => setConfirm({ kind: 'cancel' })}>Cancel workout</Button>
      </Stack>
      {draft.timer && (
        <RestBoard timer={draft.timer} disabled={saving} onStop={() => onChange({ ...draft, timer: null })}
          onAdjust={(offset) => {
            if (draft.timer && draft.timer.endAt > Date.now()) {
              onChange({ ...draft, timer: { ...draft.timer, endAt: draft.timer.endAt + offset * 1000 } });
            }
          }} />
      )}
      <Dialog open={selection !== null} onClose={() => setSelection(null)} fullWidth maxWidth="sm" aria-labelledby="workout-exercise-picker">
        <DialogTitle id="workout-exercise-picker">Add exercises</DialogTitle>
        {selection && <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{selection.length} of {remainingSlots} available slots selected</Typography>
          <ExercisePicker selectedIds={selection.map(({ id }) => id)} excludedIds={draft.exercises.map(({ id }) => id)} onToggle={(exercise) => {
            if (selection.some(({ id }) => id === exercise.id)) setSelection(selection.filter(({ id }) => id !== exercise.id));
            else if (selection.length < remainingSlots) setSelection([...selection, exercise]);
            else notify('Exercise limit reached. Deselect an exercise to choose another.', 'info');
          }} />
        </DialogContent>}
        <DialogActions>
          <Button onClick={() => setSelection(null)}>Cancel</Button>
          <Button variant="contained" disabled={!selection?.length} onClick={addExercises}>Add selected</Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog open={confirm !== null} title={title} description={discard ? 'Nothing will be saved.' : 'The logged values will be removed from this workout.'}
        confirmLabel={discard ? 'Discard workout' : 'Remove'} onCancel={() => setConfirm(null)} onConfirm={confirmRemoval} />
    </Stack>
  );
}
