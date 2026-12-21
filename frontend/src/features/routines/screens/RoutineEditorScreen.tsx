import { useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError, type FieldErrors } from '../../../api/client';
import { saveRoutine, type Routine } from '../../../api/routines';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { BackLink } from '../../../components/BackLink';
import { useErrorFocus } from '../../../components/forms/useErrorFocus';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { dockHeight } from '../../../theme';
import { RoutineExerciseEditor } from '../components/RoutineExerciseEditor';
import { RoutineExercisePicker } from '../components/RoutineExercisePicker';
import { RoutineLoadState } from '../components/RoutineLoadState';
import { useRoutine } from '../hooks/useRoutineQuery';
import { createDraft, moveItem, prepareRoutine, routineLimit, trimText, type ExerciseDraft } from '../routineDraft';

function RoutineEditor({ routine }: { routine?: Routine }) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const [draft, setDraft] = useState(() => createDraft(routine));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [picking, setPicking] = useState(false);
  const submitting = useRef(false);
  const focusError = useErrorFocus(pending);
  const setKey = useRef(0);
  const cancelPath = routine ? `/routines/${routine.id}` : '/routines';

  function clearError(field?: string) {
    setErrors((previous) => field ? { ...previous, [field]: '' } : {});
    setMessage('');
  }

  function updateExercises(exercises: ExerciseDraft[], field?: string) {
    setDraft((previous) => ({ ...previous, exercises }));
    clearError(field);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || picking) return;
    const form = event.currentTarget;
    const { body, errors: invalid } = prepareRoutine(draft);
    setErrors(invalid ?? {});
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
        setErrors(failure.fields);
        setMessage(failure.message);
      } else {
        setMessage('Could not save the routine. Try again.');
      }
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <Stack component="form" noValidate onSubmit={(event) => void submit(event)} spacing={2.5}>
      <PageHeader title={routine ? 'Edit routine' : 'Create routine'} />
      <TextField id="routine-name" name="name" label="Routine name" required value={draft.name} disabled={pending}
        error={Boolean(errors.name)} helperText={errors.name} onChange={(event) => {
          const name = event.target.value;
          setDraft((previous) => ({ ...previous, name }));
          clearError('name');
        }} />
      <TextField id="routine-description" name="description" label="Description (optional)" multiline minRows={2} value={draft.description} disabled={pending}
        error={Boolean(errors.description)} helperText={[errors.description, `${[...trimText(draft.description)].length}/1000`].filter(Boolean).join(' · ')}
        onChange={(event) => {
          const description = event.target.value;
          setDraft((previous) => ({ ...previous, description }));
          clearError('description');
        }} />
      <Box>
        <Button variant="outlined" startIcon={<Plus />} disabled={pending || draft.exercises.length >= routineLimit} onClick={() => setPicking(true)}>
          Add exercises ({draft.exercises.length}/{routineLimit})
        </Button>
      </Box>
      {errors.exercises && <Alert severity="error">{errors.exercises}</Alert>}
      {!draft.exercises.length && <EmptyState message="Add exercises from the library to set your workout targets." />}
      {draft.exercises.map((entry, index) => (
        <RoutineExerciseEditor key={entry.exercise.id} entry={entry} index={index} count={draft.exercises.length} pending={pending} errors={errors}
          onChange={(updated, field) => updateExercises(draft.exercises.map((item) => item === entry ? updated : item), field)}
          onMove={(direction) => updateExercises(moveItem(draft.exercises, index, direction))}
          onRemove={() => updateExercises(draft.exercises.filter((item) => item !== entry))}
          nextSetKey={() => --setKey.current} />
      ))}
      <Stack spacing={1} sx={{ position: { xs: 'sticky', md: 'static' }, bottom: dockHeight, zIndex: 1, bgcolor: 'background.default', py: 1.5 }}>
        {message && <Alert severity="error">{message}</Alert>}
        <Stack direction="row" justifyContent="flex-end" spacing={1}>
          <Button component={Link} to={cancelPath} disabled={pending}>Cancel</Button>
          <Button type="submit" variant="contained" loading={pending} disabled={picking}>Save routine</Button>
        </Stack>
      </Stack>
      {picking && <RoutineExercisePicker excludedIds={draft.exercises.map(({ exercise }) => exercise.id)} remaining={routineLimit - draft.exercises.length}
        onCancel={() => setPicking(false)} onAdd={(selected) => {
          updateExercises([...draft.exercises, ...selected.map(({ id, name, muscleGroup, isSystem }) => ({
            exercise: { id, name, muscleGroup, isSystem, deleted: false },
            restSeconds: '120',
            sets: [{ key: 1, targetWeight: '0', targetReps: '' }],
          }))]);
          setPicking(false);
        }} />}
    </Stack>
  );
}

function EditRoutine({ id }: { id: string }) {
  const { data, error, retry } = useRoutine(id);
  return data ? <RoutineEditor routine={data} /> : (
    <Stack spacing={2.5}>
      <PageHeader title="Edit routine" />
      <BackLink to="/routines">Back to routines</BackLink>
      <RoutineLoadState error={error} retry={retry} />
    </Stack>
  );
}

export function RoutineEditorScreen() {
  const { id } = useParams();
  return id === undefined ? <RoutineEditor /> : <EditRoutine key={id} id={id} />;
}
