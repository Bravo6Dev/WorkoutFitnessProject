import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { deleteSession, type Session } from '../../../api/sessions';
import { getRecords } from '../../../api/stats';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { PageHeader } from '../../../components/PageHeader';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { formatDate } from '../../../utils/dates';
import { formatKg, formatNumber, plural } from '../../../utils/formatNumber';
import { recordSetLabels } from '../../../utils/recordSetLabels';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { SessionExerciseResult } from '../components/SessionExerciseResult';
import { SessionRecords } from '../components/SessionRecords';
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
      <PageHeader title={session?.name ?? 'Workout details'} description={session && formatDate(session.sessionDate)}
        action={session && <Button component={Link} to={`/history/${session.id}/edit`} variant="outlined" startIcon={<Pencil aria-hidden />}>Edit</Button>} />
      {session ? <SessionResults session={session} /> : (
        <HistoryLoadState error={error} retry={retry} label="Loading workout">
          <Skeleton variant="rectangular" height={64} />
          <Skeleton variant="rectangular" height={240} />
          <Skeleton variant="rectangular" height={240} />
        </HistoryLoadState>
      )}
    </Stack>
  );
}

function SessionResults({ session }: { session: Session }) {
  const navigate = useNavigate();
  const notify = useSnackbar();
  const { data: records } = useHistoryQuery(getRecords, 'Could not load personal records.');
  const recordsByExercise = new Map(records?.map((record) => [record.exercise.id, record]));
  const entries = session.exercises.map((entry) => ({
    entry, personalBests: recordSetLabels(entry.sets, session.id, recordsByExercise.get(entry.exercise.id)),
  }));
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

  const totals = [
    { label: session.setCount === 1 ? 'Set' : 'Sets', value: formatNumber(session.setCount) },
    { label: session.repCount === 1 ? 'Rep' : 'Reps', value: formatNumber(session.repCount) },
    { label: 'Total volume', value: formatKg(session.volume) },
  ];

  return (
    <>
      <Stack component="dl" direction="row" useFlexGap flexWrap="wrap" columnGap={5} rowGap={1.5}
        sx={{ m: 0, py: 1.5, borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        {totals.map(({ label, value }) => (
          <Box key={label} sx={{ display: 'flex', flexDirection: 'column-reverse' }}>
            <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
            <Typography component="dd" variant="h2" sx={{ m: 0 }}>{value}</Typography>
          </Box>
        ))}
      </Stack>
      <SessionRecords records={entries.filter(({ personalBests }) => personalBests.size).map(({ entry, personalBests }) => ({
        id: entry.id, name: entry.exercise.name, bests: [...personalBests.values()].flat(),
      }))} />
      {session.notes && <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxWidth: '70ch' }}>{session.notes}</Typography>}
      {entries.map(({ entry, personalBests }) => <SessionExerciseResult key={entry.id} entry={entry} personalBests={personalBests} />)}
      <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}>
        <Typography variant="h2">Workout total: {formatKg(session.volume)}</Typography>
        <Typography variant="body2" color="text.secondary">
          {plural(session.exercises.length, 'exercise')}, {plural(session.setCount, 'set')}, {plural(session.repCount, 'rep')}
        </Typography>
        <Button color="error" startIcon={<Trash2 aria-hidden />} sx={{ mt: 3, ml: -2 }}
          onClick={() => { setDeleteError(''); setConfirm(true); }}>Delete workout</Button>
      </Box>
      <ConfirmDialog open={confirm} title="Delete this workout permanently?"
        description="Its sets will be removed from your history and statistics. Exercises stay in your library."
        confirmLabel="Delete workout" pending={deleting} onCancel={() => setConfirm(false)} onConfirm={() => void remove()}>
        {deleteError && <Alert severity="error" sx={{ mt: 2 }}>{deleteError}</Alert>}
      </ConfirmDialog>
    </>
  );
}
