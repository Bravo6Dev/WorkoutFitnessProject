import { Alert, Button, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { getSession, type Session } from '../../../api/sessions';
import { PageHeader } from '../../../components/PageHeader';
import { MuscleGroupTag } from '../../library';

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

export function SessionDetailScreen() {
  const { id = '' } = useParams();
  return <SessionDetail key={id} id={id} />;
}

function SessionDetail({ id }: { id: string }) {
  const [session, setSession] = useState<Session>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void getSession(id, controller.signal).then((result) => {
      if (!controller.signal.aborted) setSession(result);
    }, (failure: unknown) => {
      if (!controller.signal.aborted) setError(failure instanceof ApiError ? failure.message : 'Could not load this workout. Try again.');
    });
    return () => controller.abort();
  }, [attempt, id]);

  return (
    <Stack spacing={2.5}>
      <Button component={Link} to="/history" sx={{ alignSelf: 'flex-start' }}>Back to history</Button>
      <PageHeader title={session?.name ?? 'Workout details'} description={session?.sessionDate} />
      {error ? <Alert severity="error" action={<Button color="inherit" onClick={() => { setError(''); setAttempt((value) => value + 1); }}>Retry</Button>}>{error}</Alert>
        : !session ? <Stack aria-label="Loading workout" aria-busy="true"><Skeleton height={60} /><Skeleton height={120} /></Stack>
          : <>
            <Typography color="text.secondary">{session.setCount} sets Â· {session.repCount} reps Â· {number.format(session.volume)} kg total volume</Typography>
            {session.notes && <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{session.notes}</Typography>}
            {session.exercises.map(({ id, exercise, sets, volume }) => (
              <Stack component="section" key={id} spacing={1} aria-labelledby={`saved-exercise-${id}`}>
                <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1}>
                  <Typography variant="h2" id={`saved-exercise-${id}`} sx={{ overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
                  <MuscleGroupTag name={exercise.muscleGroup.name} />
                </Stack>
                <Typography variant="body2" color="text.secondary">{number.format(volume)} kg volume</Typography>
                <TableContainer sx={{ bgcolor: 'background.paper' }}>
                  <Table size="small" aria-label={`${exercise.name} completed sets`}>
                    <TableHead><TableRow><TableCell>Set #</TableCell><TableCell align="right">kg</TableCell><TableCell align="right">Reps</TableCell><TableCell align="right">Volume (kg)</TableCell></TableRow></TableHead>
                    <TableBody>
                      {sets.map((set) => <TableRow key={set.id}>
                        <TableCell component="th" scope="row">{set.position}</TableCell>
                        <TableCell align="right">{number.format(set.weight)}</TableCell><TableCell align="right">{set.reps}</TableCell><TableCell align="right">{number.format(set.volume)}</TableCell>
                      </TableRow>)}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Stack>
            ))}
          </>}
    </Stack>
  );
}
