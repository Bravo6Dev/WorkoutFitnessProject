import { useRef, useState } from 'react';
import { Alert, Button, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { deleteRoutine, type Routine } from '../../../api/routines';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { PageHeader } from '../../../components/PageHeader';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useDocumentTitle } from '../../../components/useDocumentTitle';
import { MuscleGroupTag } from '../../library/components/MuscleGroupTag';
import { RoutineLoadState } from '../components/RoutineLoadState';
import { useRoutine } from '../hooks/useRoutineQuery';

function restLabel(seconds: number) {
  if (!seconds) return 'No rest timer';
  return `Rest ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function RoutineDetail({ routine }: { routine: Routine }) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const [deleting, setDeleting] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);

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

  return (
    <Stack spacing={2.5} sx={{ overflowWrap: 'anywhere' }}>
      <BackLink to="/routines">Back to routines</BackLink>
      <PageHeader title={routine.name} description={routine.description ?? undefined} />
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
        <Button component={Link} to={`/workout?routineId=${routine.id}`} variant="contained">Start workout</Button>
        <Button component={Link} to={`/routines/${routine.id}/edit`}>Edit</Button>
        <Button color="error" onClick={() => { setError(''); setDeleting(true); }}>Delete</Button>
      </Stack>
      {routine.exercises.map(({ id, exercise, restSeconds, sets }) => (
        <Stack key={id} component="section" spacing={1} aria-labelledby={`routine-exercise-${id}`}>
          <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" spacing={1}>
            <Typography id={`routine-exercise-${id}`} variant="h2">{exercise.name}</Typography>
            <MuscleGroupTag name={exercise.muscleGroup.name} />
          </Stack>
          <Typography variant="body2" color="text.secondary">{restLabel(restSeconds)}</Typography>
          {exercise.deleted && <Alert severity="warning">This exercise is no longer available. Remove it when editing this routine.</Alert>}
          <TableContainer sx={{ bgcolor: 'background.paper' }}>
            <Table size="small" aria-label={`Target sets for ${exercise.name}`}>
              <TableHead>
                <TableRow><TableCell>Set</TableCell><TableCell align="right">Target kg</TableCell><TableCell align="right">Target reps</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {sets.map((set) => (
                  <TableRow key={set.position}>
                    <TableCell component="th" scope="row">{set.position}</TableCell>
                    <TableCell align="right">{set.targetWeight}</TableCell>
                    <TableCell align="right">{set.targetReps}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      ))}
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
