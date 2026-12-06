import { Alert, Button, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { deleteSession, type Session } from '../../../api/sessions';
import { getRecords, type PersonalRecord } from '../../../api/stats';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { PageHeader } from '../../../components/PageHeader';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { PersonalBestMark } from '../../../components/session/PersonalBestMark';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { SessionExerciseTitle } from '../components/SessionExerciseTitle';
import { useHistoryQuery, useSession } from '../hooks/useHistoryQuery';
import { formatSessionDate } from '../utils/formatSessionDate';

export function SessionDetailScreen() {
  const { id = '' } = useParams();
  return <SessionDetail key={id} id={id} />;
}

function SessionDetail({ id }: { id: string }) {
  const { data: session, error, retry } = useSession(id);

  return (
    <Stack spacing={2.5}>
      <Button component={Link} to="/history" sx={{ alignSelf: 'flex-start' }}>Back to history</Button>
      <PageHeader title={session?.name ?? 'Workout details'} description={session && formatSessionDate(session.sessionDate)} />
      {session ? <SessionResults session={session} /> : <HistoryLoadState error={error} retry={retry} label="Loading workout" />}
    </Stack>
  );
}

function SessionResults({ session }: { session: Session }) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const { data: records } = useHistoryQuery(getRecords, 'Could not load personal records.');
  const recordsByExercise = new Map(records?.map((record) => [record.exercise.id, record]));
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function remove() {
    if (deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteSession(session.id);
      notify('Workout deleted.');
      navigate('/history', { replace: true });
    } catch (error) {
      setDeleteError(error instanceof ApiError ? error.message : 'Could not delete this workout. Try again.');
      setDeleting(false);
    }
  }

  return (
    <>
      <Stack direction="row" gap={1}>
        <Button component={Link} to={`/history/${session.id}/edit`} variant="contained">Edit</Button>
        <Button color="error" onClick={() => { setDeleteError(''); setConfirm(true); }}>Delete</Button>
      </Stack>
      <Typography color="text.secondary">
        {formatNumber(session.setCount)} sets · {formatNumber(session.repCount)} reps · {formatKg(session.volume)} total volume
      </Typography>
      {session.notes && <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{session.notes}</Typography>}
      {session.exercises.map(({ id, exercise, sets, volume }) => (
        <Stack component="section" key={id} spacing={1} aria-labelledby={`saved-exercise-${id}`}>
          <SessionExerciseTitle exercise={exercise} headingId={`saved-exercise-${id}`} />
          <TableContainer sx={{ bgcolor: 'background.paper' }}>
            <Table size="small" aria-label={`${exercise.name} sets`} sx={{ '& .MuiTableCell-root': { px: { xs: 1, sm: 2 } } }}>
              <TableHead>
                <TableRow>
                  <TableCell>Set</TableCell>
                  <TableCell align="right">kg</TableCell>
                  <TableCell align="right">Reps</TableCell>
                  <TableCell align="right">Volume</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sets.map((set) => (
                  <TableRow key={set.id}>
                    <TableCell component="th" scope="row">
                      <Stack direction="row" alignItems="center" gap={1}>
                        {set.position}
                        <SetPersonalBest set={set} record={recordsByExercise.get(exercise.id)} />
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{formatNumber(set.weight)}</TableCell>
                    <TableCell align="right">{formatNumber(set.reps)}</TableCell>
                    <TableCell align="right">{formatKg(set.volume)}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell component="th" scope="row" colSpan={3}>Exercise volume</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>{formatKg(volume)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      ))}
      <ConfirmDialog open={confirm} title="Delete this workout permanently?"
        description="Its sets will be removed from your history and statistics. Exercises stay in your library."
        confirmLabel="Delete workout" pending={deleting} onCancel={() => setConfirm(false)} onConfirm={() => void remove()}>
        {deleteError && <Alert severity="error" sx={{ mt: 2 }}>{deleteError}</Alert>}
      </ConfirmDialog>
    </>
  );
}

function SetPersonalBest({ set, record }: { set: Session['exercises'][number]['sets'][number]; record?: PersonalRecord }) {
  if (!record) return null;
  const metrics = [
    set.weight === record.bestWeight.value && 'weight',
    set.reps === record.bestReps.value && 'reps',
    set.volume === record.bestVolume.value && 'set volume',
  ].filter(Boolean);
  return metrics.length ? <PersonalBestMark label={`Personal best: ${metrics.join(', ')}`} /> : null;
}
