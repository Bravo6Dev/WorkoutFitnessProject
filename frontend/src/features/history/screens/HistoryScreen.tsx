import { Box, Button, Link, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { listSessions } from '../../../api/sessions';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { formatShortDate } from '../../../utils/dates';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { HistoryLoadState } from '../components/HistoryLoadState';
import { useHistoryQuery } from '../hooks/useHistoryQuery';

export function HistoryScreen() {
  const { data: sessions, error, retry } = useHistoryQuery(listSessions, 'Could not load workout history. Try again.');

  return (
    <Stack spacing={2.5}>
      <PageHeader title="History" />
      {!sessions ? <HistoryLoadState error={error} retry={retry} label="Loading workout history" /> : sessions.length === 0 ? (
        <EmptyState message="No workouts saved yet." action={<Button component={RouterLink} to="/workout" variant="contained">Start a workout</Button>} />
      ) : (
        <TableContainer sx={{ bgcolor: 'background.paper' }}>
          <Table role="table" size="small" aria-label="Saved workouts" sx={{ display: { xs: 'block', sm: 'table' } }}>
            <TableHead sx={{ display: { xs: 'none', sm: 'table-header-group' } }}>
              <TableRow>
                <TableCell>Date</TableCell><TableCell>Name</TableCell>
                <TableCell align="right">Sets</TableCell><TableCell align="right">Reps</TableCell><TableCell align="right">Volume</TableCell>
              </TableRow>
            </TableHead>
            <TableBody role="rowgroup" sx={{ display: { xs: 'block', sm: 'table-row-group' } }}>
              {sessions.map((session) => (
                <TableRow role="row" key={session.id} hover sx={{
                  position: 'relative', '&:focus-within': { bgcolor: 'action.hover' },
                  '&:has(a:focus-visible)': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
                  display: { xs: 'grid', sm: 'table-row' },
                  gridTemplateColumns: '3.25rem 4.5rem minmax(7rem, 8rem)', justifyContent: 'space-between', alignItems: 'baseline',
                  px: { xs: 1.5, sm: 0 }, py: { xs: 1, sm: 0 },
                  borderBottom: { xs: '1px solid', sm: 0 }, borderBottomColor: { xs: 'divider' }, '&:last-of-type': { borderBottom: 0 },
                  '& > .MuiTableCell-root': { display: { xs: 'block', sm: 'table-cell' }, height: { xs: 'auto', sm: 44 }, borderBottomWidth: { xs: 0, sm: 1 }, p: { xs: 0, sm: 1 } },
                }}>
                  <TableCell role="cell" sx={{ color: 'text.secondary', whiteSpace: 'nowrap', width: { sm: '12%' } }}>
                    <Box component="time" dateTime={session.sessionDate}>{formatShortDate(session.sessionDate)}</Box>
                  </TableCell>
                  <TableCell component="th" role="rowheader" scope="row" sx={{ gridColumn: '2 / -1', overflowWrap: 'anywhere' }}>
                    <Link component={RouterLink} to={`/history/${session.id}`} color="text.primary" underline="hover"
                      sx={{ fontWeight: 700, '&::after': { content: '""', position: 'absolute', inset: 0 } }}>{session.name}</Link>
                  </TableCell>
                  <HistoryMetric label="Sets" value={formatNumber(session.setCount)} />
                  <HistoryMetric label="Reps" value={formatNumber(session.repCount)} />
                  <HistoryMetric label="Volume" value={formatKg(session.volume)} />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  );
}

function HistoryMetric({ label, value }: { label: string; value: string }) {
  return (
    <TableCell role="cell" align="right" sx={{ whiteSpace: 'nowrap', width: { sm: '15%' } }}>
      <Box component="span" sx={{ display: { sm: 'none' }, typography: 'caption', color: 'text.secondary', mr: 0.5 }}>{label}</Box>
      {value}
    </TableCell>
  );
}
