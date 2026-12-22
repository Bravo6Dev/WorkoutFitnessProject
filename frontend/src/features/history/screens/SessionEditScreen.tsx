import { useState } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import { Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Session } from '../../../api/sessions';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { SessionExercisePicker } from '../../../components/session/SessionExercisePicker';
import { Dock } from '../../../components/shell/Dock';
import { dockHeight, surface } from '../../../theme';
import { localToday, maxEntries } from '../../../utils/sessionInput';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { SessionExerciseEditor } from '../components/SessionExerciseEditor';
import { useSession } from '../hooks/useHistoryQuery';
import { useSessionEditor } from '../hooks/useSessionEditor';

const formId = 'workout-editor';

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
          <BackLink to="/history">Back to history</BackLink>
          <HistoryLoadState error={error} retry={retry} label="Loading workout to edit" />
        </>
      )}
    </Stack>
  );
}

function SessionForm({ session }: { session: Session }) {
  const navigate = useNavigate();
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  const editor = useSessionEditor(session);
  const { draft, fields, message, saving, selection, removal, detailPath } = editor;
  const [discarding, setDiscarding] = useState(false);
  const remaining = maxEntries - draft.exercises.length;

  const add = (
    <Button variant="contained" color="inherit" fullWidth startIcon={<Plus />} data-focus="add-exercises"
      disabled={saving || remaining === 0} onClick={() => editor.setSelection([])}>Add exercises</Button>
  );
  const buttons = (
    <Stack direction="row" justifyContent="flex-end" spacing={1}>
      <Button color="inherit" disabled={saving} onClick={() => editor.changed() ? setDiscarding(true) : navigate(detailPath)}
        sx={{ minHeight: { xs: 56, md: 44 } }}>Cancel</Button>
      <Button type="submit" form={formId} variant="contained" loading={saving} disabled={selection !== null}
        sx={{ flex: { xs: 1, md: 'none' }, minHeight: { xs: 56, md: 44 }, '&.Mui-focusVisible': { outlineColor: 'primary.contrastText', outlineOffset: -5 } }}>Save changes</Button>
    </Stack>
  );

  return (
    <Stack component="form" id={formId} noValidate onSubmit={(event) => void editor.save(event)} spacing={2.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Workout name" required fullWidth value={draft.name} disabled={saving}
          error={!!fields.name} helperText={fields.name} onChange={(event) => editor.changeText('name', event.target.value)} />
        <TextField label="Workout date" type="date" required value={draft.sessionDate} disabled={saving}
          error={!!fields.sessionDate} helperText={fields.sessionDate} onChange={(event) => editor.changeText('sessionDate', event.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: localToday() } }} sx={{ minWidth: { sm: 190 } }} />
      </Stack>
      <TextField label="Notes" multiline minRows={2} value={draft.notes} disabled={saving}
        error={!!fields.notes} helperText={fields.notes} onChange={(event) => editor.changeText('notes', event.target.value)} />
      {fields.exercises && <Alert severity="error">{fields.exercises}</Alert>}
      <Box role="status" sx={visuallyHidden}>{editor.announcement}</Box>
      {draft.exercises.length ? (
        <>
          <Box component="ol" aria-label="Exercises" sx={{ ...surface, m: 0, p: 0, listStyle: 'none', '& > li + li': { borderTop: 1, borderColor: 'divider' } }}>
            {draft.exercises.map((exercise, index) => <SessionExerciseEditor key={exercise.id} exercise={exercise} index={index} editor={editor} />)}
          </Box>
          <Box>
            {add}
            {remaining === 0 && (
              <Typography variant="caption" component="p" color="text.secondary" textAlign="center" sx={{ mt: 0.5 }}>50-exercise limit reached</Typography>
            )}
          </Box>
        </>
      ) : <EmptyState message="Add an exercise with at least one set to save this workout." action={add} />}
      {message && <Alert severity="error">{message}</Alert>}
      {phone ? (
        <Dock>
          <Box sx={{ bgcolor: 'background.default', px: 2, py: 1, maxWidth: 720, mx: 'auto' }}>{buttons}</Box>
        </Dock>
      ) : (
        <Box sx={{ position: 'sticky', bottom: dockHeight, zIndex: 2, bgcolor: 'background.default', py: 1.5 }}>{buttons}</Box>
      )}
      <SessionExercisePicker selection={selection} excludedIds={draft.exercises.map(({ id }) => id)}
        onSelectionChange={editor.setSelection} onAdd={editor.addExercises} />
      <ConfirmDialog open={removal !== null} title="Remove this exercise?"
        description="The logged values will be removed from this workout when you save."
        confirmLabel="Remove" onCancel={() => editor.setRemoval(null)} onConfirm={editor.removeExercise} />
      <ConfirmDialog open={discarding} title="Discard changes?" description="Your unsaved changes to this workout will be lost."
        confirmLabel="Discard changes" cancelLabel="Keep editing" onCancel={() => setDiscarding(false)} onConfirm={() => navigate(detailPath)} />
    </Stack>
  );
}
