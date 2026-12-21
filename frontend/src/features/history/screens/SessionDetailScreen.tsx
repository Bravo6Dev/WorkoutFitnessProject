import { Alert, Button, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { deleteSession, type Session } from '../../../api/sessions';
import { getRecords, type PersonalRecord } from '../../../api/stats';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { PageHeader } from '../../../components/PageHeader';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { PersonalBestMark } from '../../../components/session/PersonalBestMark';
import { formatDate } from '../../../utils/dates';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { SessionExerciseTitle } from '../components/SessionExerciseTitle';
import { useHistoryQuery, useSession } from '../hooks/useHistoryQuery';

export function SessionDetailScreen() {
  const { id = '' } = useParams();
  return <SessionDetail key={id} id={id} />;
}

function SessionDetail({ id }: { id: string }) {
  const { data: session, error, retry } = useSession(id);

  return (
    <Stack spacing={2.5}>
      <BackLink to="/history">Back to history</BackLink>
      <PageHeader title={session?.name ?? 'Workout details'} description={session && formatDate(session.sessionDate)} />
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
      notify('Workout deleted');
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
        {formatNumber(session.setCount)} {session.setCount === 1 ? 'set' : 'sets'} · {formatNumber(session.repCount)} {session.repCount === 1 ? 'rep' : 'reps'} · {formatKg(session.volume)} total volume
      </Typography>
      {session.notes && <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{session.notes}</Typography>}
      {session.exercises.map(({ id, exercise, sets, volume }) => {
        const personalBests = recordSetLabels(sets, session.id, recordsByExercise.get(exercise.id));
        return (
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
                        {personalBests.has(set.id) && <PersonalBestMark label={`Personal record: ${personalBests.get(set.id)?.join(', ')}`} />}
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
        );
      })}
      <ConfirmDialog open={confirm} title="Delete this workout permanently?"
        description="Its sets will be removed from your history and statistics. Exercises stay in your library."
        confirmLabel="Delete workout" pending={deleting} onCancel={() => setConfirm(false)} onConfirm={() => void remove()}>
        {deleteError && <Alert severity="error" sx={{ mt: 2 }}>{deleteError}</Alert>}
      </ConfirmDialog>
    </>
  );
}

function recordSetLabels(sets: Session['exercises'][number]['sets'], sessionId: number, record?: PersonalRecord) {
  const labels = new Map<number, string[]>();
  if (!record) return labels;
  const { bestWeight, bestReps, bestVolume } = record;
  const byId = [...sets].sort((left, right) => left.id - right.id);
  const matches = [
    ['weight', bestWeight, byId.find((set) => set.weight === bestWeight.value && set.reps === bestWeight.reps)],
    ['reps', bestReps, byId.find((set) => set.reps === bestReps.value && set.weight === bestReps.weight)],
    ['set volume', bestVolume, byId.find((set) => set.volume === bestVolume.value && set.weight === bestVolume.weight && set.reps === bestVolume.reps)],
  ] as const;
  for (const [label, metric, set] of matches) {
    if (metric.sessionId === sessionId && metric.value > 0 && set) {
      labels.set(set.id, [...(labels.get(set.id) ?? []), label]);
    }
  }
  return labels;
}
