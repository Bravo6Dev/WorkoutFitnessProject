import ChevronRight from '@mui/icons-material/ChevronRight';
import { Box, Button, List, ListItem, ListItemButton, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { listSessions } from '../../../api/sessions';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { useHistoryQuery } from '../hooks/useHistoryQuery';
import { formatSessionDate } from '../utils/formatSessionDate';

export function HistoryScreen() {
  const { data: sessions, error, retry } = useHistoryQuery(listSessions, 'Could not load workout history. Try again.');

  return (
    <Stack spacing={2.5}>
      <PageHeader title="History" />
      {!sessions ? <HistoryLoadState error={error} retry={retry} label="Loading workout history" /> : sessions.length === 0 ? (
        <EmptyState message="No workouts saved yet" action={<Button component={Link} to="/workout" variant="contained">Start a workout</Button>} />
      ) : (
        <List disablePadding aria-label="Saved workouts" sx={{ bgcolor: 'background.paper' }}>
          {sessions.map((session) => (
            <ListItem key={session.id} disablePadding sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <ListItemButton component={Link} to={`/history/${session.id}`} sx={{ gap: 1, py: 1.5, px: { xs: 1.5, sm: 2 } }}>
                <Box sx={{ flex: 1, minWidth: 0, display: 'grid', alignItems: 'center', gap: 1, gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) auto' } }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{session.name}</Typography>
                    <Typography component="time" dateTime={session.sessionDate} variant="body2" color="text.secondary">
                      {formatSessionDate(session.sessionDate)}
                    </Typography>
                  </Box>
                  <Stack direction="row" useFlexGap flexWrap="wrap" columnGap={2} rowGap={0.5}>
                    <HistoryMetric label={session.exerciseCount === 1 ? 'exercise' : 'exercises'} value={formatNumber(session.exerciseCount)} />
                    <HistoryMetric label={session.setCount === 1 ? 'set' : 'sets'} value={formatNumber(session.setCount)} />
                    <HistoryMetric label={session.repCount === 1 ? 'rep' : 'reps'} value={formatNumber(session.repCount)} />
                    <HistoryMetric label="volume" value={formatKg(session.volume)} />
                  </Stack>
                </Box>
                <ChevronRight color="action" fontSize="small" />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Stack>
  );
}

function HistoryMetric({ label, value }: { label: string; value: string }) {
  return (
    <Typography variant="body2" color="text.secondary">
      <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>{value}</Box> {label}
    </Typography>
  );
}
