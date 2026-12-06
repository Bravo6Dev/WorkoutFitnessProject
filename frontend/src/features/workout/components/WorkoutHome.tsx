import { Alert, Button, List, ListItem, Skeleton, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { useRoutineList } from '../../routines';
import type { WorkoutDraft } from '../workoutDraft';

export function WorkoutHome({ draft, onStart }: { draft: WorkoutDraft | null; onStart: () => void }) {
  const { data, error, retry } = useRoutineList();
  return (
    <Stack spacing={2.5}>
      <PageHeader title="Workout" />
      {draft && (
        <Alert severity="info" action={<Button component={Link} to="/workout" color="inherit">Resume</Button>}>
          Workout in progress: {draft.name || 'Workout'}
        </Alert>
      )}
      <Button variant="contained" onClick={onStart} sx={{ alignSelf: 'flex-start' }}>Start empty workout</Button>
      <Typography variant="h2">Your routines</Typography>
      {error ? <Alert severity="error" action={<Button onClick={retry} color="inherit">Retry</Button>}>{error}</Alert>
        : !data ? <Stack aria-label="Loading routines" aria-busy="true"><Skeleton height={48} /><Skeleton height={48} /></Stack>
          : data.length === 0 ? <EmptyState message="Create a routine to use it as a workout template." />
            : (
              <List disablePadding aria-label="Your routines" sx={{ bgcolor: 'background.paper' }}>
                {data.map((routine) => (
                  <ListItem key={routine.id} divider sx={{ gap: 2, justifyContent: 'space-between' }}>
                    <Typography sx={{ overflowWrap: 'anywhere' }}>{routine.name}</Typography>
                    <Button component={Link} to={`/workout?routineId=${routine.id}`} aria-label={`Start ${routine.name}`}>Start</Button>
                  </ListItem>
                ))}
              </List>
            )}
    </Stack>
  );
}
