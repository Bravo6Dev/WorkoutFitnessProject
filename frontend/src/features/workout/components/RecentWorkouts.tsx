import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { listSessions } from '../../../api/sessions';
import { formatRecentDate } from '../../../utils/dates';
import { formatKg } from '../../../utils/formatNumber';
import { localToday } from '../../../utils/sessionInput';
import { HistoryLoadState, useHistoryQuery } from '../../history';

export function RecentWorkouts() {
  const { data: sessions, error, retry } = useHistoryQuery(listSessions, 'Could not load recent workouts. Try again.');
  return (
    <Box component="section" aria-labelledby="recent-workouts">
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 0.5 }}>
        <Typography variant="h3" component="h2" id="recent-workouts">Recent workouts</Typography>
        {!!sessions?.length && <Button component={Link} to="/history" aria-label="View all workouts" sx={{ minWidth: 0, mr: -1, px: 1, color: 'text.secondary' }}>View all</Button>}
      </Stack>
      {!sessions ? <HistoryLoadState error={error} retry={retry} label="Loading recent workouts" /> : !sessions.length ? (
        <Typography variant="body2" color="text.secondary">No workouts saved yet. Finish a workout to see it here.</Typography>
      ) : sessions.slice(0, 3).map((session) => (
        <ButtonBase key={session.id} component={Link} to={`/history/${session.id}`}
          aria-label={`${session.name}, ${formatRecentDate(session.sessionDate, localToday())}, ${formatKg(session.volume)}`}
          sx={{ width: 1, minHeight: 44, gap: 2, justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 0, borderRadius: 1, textAlign: 'left' }}>
          <Typography variant="body2" fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>{session.name}</Typography>
          <Typography variant="body2" color="text.secondary">{formatRecentDate(session.sessionDate, localToday())}, {formatKg(session.volume)}</Typography>
        </ButtonBase>
      ))}
    </Box>
  );
}
