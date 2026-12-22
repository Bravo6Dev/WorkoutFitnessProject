import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Alert, Box, Button, Stack, TextField, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import { useNavigate, useParams } from 'react-router-dom';
import type { Exercise } from '../../../api/exercises';
import type { Routine } from '../../../api/routines';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { SessionExercisePicker } from '../../../components/session/SessionExercisePicker';
import { Dock } from '../../../components/shell/Dock';
import { dockHeight, surface } from '../../../theme';
import { RoutineExerciseEditor } from '../components/RoutineExerciseEditor';
import { RoutineLoadState } from '../components/RoutineLoadState';
import { useRoutineEditor } from '../hooks/useRoutineEditor';
import { useRoutine } from '../hooks/useRoutineQuery';
import { routineLimit, trimText } from '../routineDraft';

const formId = 'routine-editor';

function RoutineEditor({ routine }: { routine?: Routine }) {
  const navigate = useNavigate();
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  const { draft, errors, message, announcement, pending, actions, addExercises, editText, submit, changed } = useRoutineEditor(routine);
  const [selection, setSelection] = useState<Exercise[] | null>(null);
  const [describing, setDescribing] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const cancelPath = routine ? `/routines/${routine.id}` : '/routines';
  const length = [...trimText(draft.description)].length;
  const count = draft.exercises.length;

  const add = (
    <Button variant="contained" color="inherit" fullWidth startIcon={<Plus />} data-focus="add-exercises"
      disabled={pending || count >= routineLimit} onClick={() => setSelection([])}>Add exercises</Button>
  );
  const buttons = (
    <Stack direction="row" justifyContent="flex-end" spacing={1}>
      <Button color="inherit" disabled={pending} onClick={() => changed() ? setDiscarding(true) : navigate(cancelPath)}
        sx={{ minHeight: { xs: 56, md: 44 } }}>Cancel</Button>
      <Button type="submit" form={formId} variant="contained" loading={pending} disabled={selection !== null}
        sx={{ flex: { xs: 1, md: 'none' }, minHeight: { xs: 56, md: 44 }, '&.Mui-focusVisible': { outlineColor: 'primary.contrastText', outlineOffset: -5 } }}>Save routine</Button>
    </Stack>
  );

  return (
    <Stack component="form" id={formId} noValidate onSubmit={(event) => void submit(event)} spacing={2.5}>
      <PageHeader title={routine ? 'Edit routine' : 'Create routine'} />
      <TextField id="routine-name" name="name" label="Routine name" required value={draft.name} disabled={pending}
        error={Boolean(errors.name)} helperText={errors.name} onChange={(event) => editText('name', event.target.value)} />
      <TextField id="routine-description" name="description" label="Description (optional)" multiline minRows={2} value={draft.description} disabled={pending}
        error={Boolean(errors.description)}
        // The blank keeps the line reserved, so showing the counter does not move what is below.
        helperText={[errors.description, (describing || length >= 900) && `${length}/1000`].filter(Boolean).join(' · ') || ' '}
        onFocus={() => setDescribing(true)} onBlur={() => setDescribing(false)}
        onChange={(event) => editText('description', event.target.value)} />
      {errors.exercises && <Alert severity="error">{errors.exercises}</Alert>}
      <Box role="status" sx={visuallyHidden}>{announcement}</Box>
      {count ? (
        <>
          <Box component="ol" aria-label="Exercises" sx={{ ...surface, m: 0, p: 0, listStyle: 'none', '& > li + li': { borderTop: 1, borderColor: 'divider' } }}>
            {draft.exercises.map((entry, index) => (
              <RoutineExerciseEditor key={entry.exercise.id} entry={entry} index={index} count={count} pending={pending} errors={errors} actions={actions} />
            ))}
          </Box>
          <Box>
            {add}
            {count >= routineLimit - 5 && (
              <Typography variant="caption" component="p" color="text.secondary" textAlign="center" sx={{ mt: 0.5 }}>
                {count >= routineLimit ? `${routineLimit}-exercise limit reached` : `${count} of ${routineLimit} exercises`}
              </Typography>
            )}
          </Box>
        </>
      ) : <EmptyState message="Add exercises from the library to set your workout targets." action={add} />}
      {message && <Alert severity="error">{message}</Alert>}
      {phone ? (
        <Dock>
          <Box sx={{ bgcolor: 'background.default', px: 2, py: 1, maxWidth: 720, mx: 'auto' }}>{buttons}</Box>
        </Dock>
      ) : (
        <Box sx={{ position: 'sticky', bottom: dockHeight, zIndex: 2, bgcolor: 'background.default', py: 1.5 }}>{buttons}</Box>
      )}
      <SessionExercisePicker selection={selection} excludedIds={draft.exercises.map(({ exercise }) => exercise.id)} onSelectionChange={setSelection}
        onAdd={() => {
          if (selection?.length) addExercises(selection);
          setSelection(null);
        }} />
      <ConfirmDialog open={discarding} title="Discard changes?" description="Your unsaved changes to this routine will be lost."
        confirmLabel="Discard changes" cancelLabel="Keep editing" onCancel={() => setDiscarding(false)} onConfirm={() => navigate(cancelPath)} />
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
