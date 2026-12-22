import { Button, Stack } from '@mui/material';
import { Link } from 'react-router-dom';
import { listSessions, type SessionSummary } from '../../../api/sessions';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { HistoryMonth, HistoryMonthSkeleton } from '../components/HistoryMonth';
import { useHistoryQuery } from '../hooks/useHistoryQuery';

/** The list arrives newest first, so each month's workouts are already next to each other. */
function byMonth(sessions: SessionSummary[]) {
  const months = new Map<string, SessionSummary[]>();
  for (const session of sessions) {
    const month = session.sessionDate.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), session]);
  }
  return [...months];
}

export function HistoryScreen() {
  const { data: sessions, error, retry } = useHistoryQuery(listSessions, 'Could not load workout history. Try again.');

  return (
    <Stack spacing={2.5}>
      <PageHeader title="History" />
      {!sessions ? (
        <HistoryLoadState error={error} retry={retry} label="Loading workout history"><HistoryMonthSkeleton /></HistoryLoadState>
      ) : sessions.length === 0 ? (
        <EmptyState message="No workouts saved yet." action={<Button component={Link} to="/workout" variant="contained">Start a workout</Button>} />
      ) : (
        <Stack spacing={4}>
          {byMonth(sessions).map(([month, entries]) => <HistoryMonth key={month} month={month} sessions={entries} />)}
        </Stack>
      )}
    </Stack>
  );
}
