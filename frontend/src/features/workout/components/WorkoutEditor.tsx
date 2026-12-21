import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown } from 'lucide-react';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useNavigate } from 'react-router-dom';
import { ApiError, type FieldErrors } from '../../../api/client';
import { saveSession } from '../../../api/sessions';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { EmptyState } from '../../../components/EmptyState';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useErrorFocus } from '../../../components/forms/useErrorFocus';
import { SessionExercisePicker } from '../../../components/session/SessionExercisePicker';
import { useDocumentTitle } from '../../../components/useDocumentTitle';
import { atMidnight, formatDate } from '../../../utils/dates';
import { localToday, maxEntries, remapSessionErrors, setErrors, textLength } from '../../../utils/sessionInput';
import type { Exercise } from '../../library';
import { clampRestSeconds, nextSet, noCompletedSets, prepareSession, restError, type WorkingExercise, type WorkingSet, type WorkoutDraft } from '../workoutDraft';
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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [selection, setSelection] = useState<Exercise[] | null>(null);
  const active = useRef(false);
  const requestPending = useRef(false);
  const focusError = useErrorFocus(saving);
  useDocumentTitle(draft.name.trim() || 'Workout');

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
    const form = event.currentTarget;
    const { input, completed, fields } = prepareSession(draft);
    setFields(fields);
    if (fields.sessionDate || fields.notes) setDetailsOpen(true);
    if (completed.length === 0 || Object.keys(fields).length > 0) {
      setMessage(completed.length === 0 ? noCompletedSets : 'Please check the highlighted fields.');
      focusError(form);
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
      focusError(form);
      setMessage(error instanceof ApiError ? error.message : 'Could not save your workout. Try again.');
      if (error instanceof ApiError && error.status === 422) {
        const validationFields = remapSessionErrors(error.fields, completed);
        setFields(validationFields);
        if (validationFields.sessionDate || validationFields.notes) setDetailsOpen(true);
      }
    } finally {
      requestPending.current = false;
      if (active.current) setSaving(false);
    }
  }

  const remainingSlots = maxEntries - draft.exercises.length;
  const discard = confirm?.kind === 'cancel';
  const title = discard ? 'Discard this workout?' : confirm?.kind === 'exercise' ? 'Remove this exercise?' : 'Remove this set?';
  const noteLength = textLength(draft.notes.trim());
  const dateLabel = Number.isFinite(atMidnight(draft.sessionDate).valueOf()) ? formatDate(draft.sessionDate) : 'No date selected';
  return (
    <Stack component="form" noValidate onSubmit={(event) => void finish(event)} spacing={{ xs: 1.5, sm: 2.5 }}>
      <Stack component="header" spacing={0.5}>
        <Typography variant="h1" sx={visuallyHidden}>{draft.name.trim() || 'Workout name'}</Typography>
        <TextField label="Workout name" required fullWidth size="small" disabled={saving} value={draft.name} error={!!fields.name} helperText={fields.name}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ '& .MuiInputBase-input': { typography: 'h1', py: 0.75 } }}
          onChange={(event) => { replaceErrors('name'); onChange({ ...draft, name: event.target.value }); }} />
        <Accordion disableGutters elevation={0} expanded={detailsOpen} onChange={(_, expanded) => setDetailsOpen(expanded)}
          sx={{ bgcolor: 'transparent', '&::before': { display: 'none' }, borderBottom: 1, borderColor: 'divider' }}>
          <AccordionSummary id="workout-details" aria-controls="workout-details-panel" expandIcon={<ChevronDown />}
            sx={{ minHeight: 44, px: 0.5, '& .MuiAccordionSummary-content': { my: 0.5 } }}>
            <Stack direction="row" alignItems="baseline" gap={1.5}>
              <Typography variant="body2" fontWeight={700}>Details</Typography>
              <Typography variant="body2" color="text.secondary">{dateLabel}</Typography>
            </Stack>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0.5 }}>
            <Stack spacing={1.5}>
              <TextField label="Workout date" type="date" required disabled={saving} value={draft.sessionDate} error={!!fields.sessionDate} helperText={fields.sessionDate}
                slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: localToday() } }}
                onChange={(event) => { replaceErrors('sessionDate'); onChange({ ...draft, sessionDate: event.target.value }); }} sx={{ alignSelf: { sm: 'flex-start' } }} />
              <TextField label="Notes" multiline minRows={2} disabled={saving} value={draft.notes} error={!!fields.notes}
                helperText={[fields.notes, noteLength >= 900 ? `${noteLength} / 1000` : undefined].filter(Boolean).join(' ')}
                onChange={(event) => { replaceErrors('notes'); onChange({ ...draft, notes: event.target.value }); }} />
            </Stack>
          </AccordionDetails>
        </Accordion>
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
            const now = Date.now();
            if (draft.timer && draft.timer.endAt > now) {
              const seconds = clampRestSeconds((draft.timer.endAt - now) / 1000 + offset);
              onChange({ ...draft, timer: { ...draft.timer, endAt: now + seconds * 1000 } });
            }
          }} />
      )}
      <SessionExercisePicker selection={selection} excludedIds={draft.exercises.map(({ id }) => id)}
        onSelectionChange={setSelection} onAdd={addExercises} />
      <ConfirmDialog open={confirm !== null} title={title} description={discard ? 'Nothing will be saved.' : 'The logged values will be removed from this workout.'}
        confirmLabel={discard ? 'Discard workout' : 'Remove'} onCancel={() => setConfirm(null)} onConfirm={confirmRemoval} />
    </Stack>
  );
}
