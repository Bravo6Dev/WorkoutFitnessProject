import ChevronRight from '@mui/icons-material/ChevronRight';
import { Alert, Box, Button, List, ListItem, ListItemButton, Skeleton, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { listSessions } from '../../../api/sessions';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { formatDate } from '../../../utils/dates';
import { HistoryLoadState, useHistoryQuery } from '../../history';
import { useRoutineList } from '../../routines';
import type { WorkoutDraft } from '../workoutDraft';

export function WorkoutHome({ draft, onStart }: { draft: WorkoutDraft | null; onStart: () => void }) {
  const { data, error, retry } = useRoutineList();
  return (
    <Stack spacing={3}>
      <PageHeader title="Workout" />
      {draft && (
        <Alert severity="info" action={<Button component={Link} to="/workout" variant="contained">Resume workout</Button>}>
          Workout in progress: {draft.name || 'Workout'}
        </Alert>
      )}
      <Button variant={draft ? 'outlined' : 'contained'} onClick={onStart} sx={{ alignSelf: 'flex-start' }}>Start empty workout</Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: { lg: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 3, lg: 4 } }}>
        <Stack component="section" spacing={1} aria-labelledby="your-routines">
          <Stack direction="row" alignItems="center" sx={{ minHeight: 44 }}>
            <Typography variant="h2" id="your-routines">Your routines</Typography>
          </Stack>
          {error ? <Alert severity="error" action={<Button onClick={retry} color="inherit">Retry</Button>}>{error}</Alert>
            : !data ? <Stack aria-label="Loading routines" aria-busy="true"><Skeleton height={48} /><Skeleton height={48} /></Stack>
              : data.length === 0 ? <EmptyState message="Create a reusable routine, or start an empty workout above."
                action={<Button component={Link} to="/routines/new" variant="outlined">Create routine</Button>} />
                : (
                  <List disablePadding aria-labelledby="your-routines" sx={{ bgcolor: 'background.paper' }}>
                    {data.map((routine) => (
                      <ListItem key={routine.id} divider sx={{ gap: 2, justifyContent: 'space-between' }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{routine.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatNumber(routine.exerciseCount)} {routine.exerciseCount === 1 ? 'exercise' : 'exercises'} · {formatNumber(routine.setCount)} {routine.setCount === 1 ? 'set' : 'sets'}
                          </Typography>
                        </Box>
                        <Button component={Link} to={`/workout?routineId=${routine.id}`} aria-label={`Start ${routine.name}`}>Start</Button>
                      </ListItem>
                    ))}
                  </List>
                )}
        </Stack>
        <RecentWorkouts />
      </Box>
    </Stack>
  );
}

function RecentWorkouts() {
  const { data: sessions, error, retry } = useHistoryQuery(listSessions, 'Could not load recent workouts. Try again.');

  return (
    <Stack component="section" spacing={1} aria-labelledby="recent-workouts">
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Typography variant="h2" id="recent-workouts">Recent workouts</Typography>
        <Button component={Link} to="/history" aria-label="View all workouts">View all</Button>
      </Stack>
      {!sessions ? <HistoryLoadState error={error} retry={retry} label="Loading recent workouts" /> : sessions.length === 0 ? (
        <EmptyState message="No workouts saved yet. Finish a workout to see it here." />
      ) : (
        <List disablePadding aria-labelledby="recent-workouts" sx={{ bgcolor: 'background.paper' }}>
          {sessions.slice(0, 3).map((session) => (
            <ListItem key={session.id} disablePadding divider>
              <ListItemButton component={Link} to={`/history/${session.id}`} sx={{ gap: 1, minHeight: 56 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{session.name}</Typography>
                  <Typography component="time" dateTime={session.sessionDate} variant="body2" color="text.secondary">
                    {formatDate(session.sessionDate)}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'right', flexShrink: 0 }}>
                  <Box component="span" sx={{ display: 'block', fontWeight: 700, color: 'text.primary' }}>{formatKg(session.volume)}</Box>
                  volume
                </Typography>
                <ChevronRight color="action" fontSize="small" />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Stack>
  );
}
