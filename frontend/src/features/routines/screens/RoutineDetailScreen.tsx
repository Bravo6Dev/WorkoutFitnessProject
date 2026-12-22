import { useRef, useState } from 'react';
import { Alert, Box, Button, Stack, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Play, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { deleteRoutine, type Routine } from '../../../api/routines';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { PageHeader } from '../../../components/PageHeader';
import { Dock } from '../../../components/shell/Dock';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useDocumentTitle } from '../../../components/useDocumentTitle';
import { surface } from '../../../theme';
import { plural } from '../../../utils/formatNumber';
import { useAuth } from '../../auth';
import { draftKey, readDraft } from '../../workout';
import { RoutineExerciseSummary } from '../components/RoutineExerciseSummary';
import { RoutineLoadState } from '../components/RoutineLoadState';
import { useRoutine } from '../hooks/useRoutineQuery';

function RoutineDetail({ routine }: { routine: Routine }) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  const [deleting, setDeleting] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const resuming = readDraft(draftKey(useAuth().user!.id)) !== null;
  const setCount = routine.exercises.reduce((total, { sets }) => total + sets.length, 0);

  async function confirmDelete() {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError('');
    try {
      await deleteRoutine(routine.id);
      notify('Routine deleted');
      navigate('/routines', { replace: true });
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Could not delete the routine. Try again.');
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const start = (
    <Button component={Link} to={`/workout?routineId=${routine.id}`} variant={resuming ? 'outlined' : 'contained'} fullWidth={phone} startIcon={<Play />}
      // A lime ring would vanish on the lime button.
      sx={{ minHeight: phone ? 56 : undefined, fontSize: phone ? '1.0625rem' : undefined, '&.Mui-focusVisible': resuming ? undefined : { outlineColor: 'primary.contrastText', outlineOffset: -5 } }}>
      Start workout
    </Button>
  );

  return (
    <Stack spacing={2.5} sx={{ overflowWrap: 'anywhere' }}>
      <BackLink to="/routines">Back to routines</BackLink>
      <Box>
        <PageHeader title={routine.name} description={routine.description ?? undefined} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{plural(routine.exercises.length, 'exercise')}, {plural(setCount, 'set')}</Typography>
      </Box>
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
        {!phone && start}
        <Button component={Link} to={`/routines/${routine.id}/edit`} variant="contained" color="inherit">Edit</Button>
        <Button color="inherit" startIcon={<Trash2 />} onClick={() => { setError(''); setDeleting(true); }}
          sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}>Delete</Button>
      </Stack>
      <Box component="ol" aria-label="Exercises" sx={{ ...surface, m: 0, p: 0, listStyle: 'none', '& > li + li': { borderTop: 1, borderColor: 'divider' } }}>
        {routine.exercises.map((item) => <RoutineExerciseSummary key={item.id} item={item} />)}
      </Box>
      {phone && (
        <Dock>
          <Box sx={{ bgcolor: 'background.default', px: 2, py: 1, maxWidth: 720, mx: 'auto' }}>{start}</Box>
        </Dock>
      )}
      <ConfirmDialog open={deleting} title={`Delete ${routine.name}?`} description="Exercises and workout history will be kept." confirmLabel="Delete routine" pending={pending} onCancel={() => setDeleting(false)} onConfirm={() => void confirmDelete()}>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </ConfirmDialog>
    </Stack>
  );
}

function LoadedRoutineDetail({ id }: { id: string }) {
  const { data, error, retry } = useRoutine(id);
  useDocumentTitle(data ? undefined : 'Routine');
  return data ? <RoutineDetail routine={data} /> : (
    <Stack spacing={2.5}>
      <BackLink to="/routines">Back to routines</BackLink>
      <RoutineLoadState error={error} retry={retry} />
    </Stack>
  );
}

export function RoutineDetailScreen() {
  const { id = '' } = useParams();
  return <LoadedRoutineDetail key={id} id={id} />;
}
