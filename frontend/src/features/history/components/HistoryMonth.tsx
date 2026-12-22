import { Box, ButtonBase, Skeleton, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Link } from 'react-router-dom';
import type { SessionSummary } from '../../../api/sessions';
import { surface } from '../../../theme';
import { atMidnight } from '../../../utils/dates';
import { formatKg, formatNumber } from '../../../utils/formatNumber';

const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' });

/** Shared by the column heads, the rows and their skeleton, so they line up. */
const columns = {
  display: 'grid',
  gridTemplateColumns: { xs: '2.75rem minmax(0, 1fr)', md: '6rem minmax(0, 1fr) 4.5rem 4.5rem 8rem' },
  columnGap: 2,
  alignItems: { xs: 'start', md: 'center' },
  px: 2,
} as const;

const rows = { m: 0, p: 0, listStyle: 'none', '& > li + li': { borderTop: 1, borderColor: 'divider' } } as const;

/** A figure says its unit in words on phones; on wide screens the column head does, and the word is only read out. */
function Figure({ value, unit }: { value: string; unit: string }) {
  return (
    <Box component="span" sx={{ textAlign: { md: 'right' }, overflowWrap: 'anywhere' }}>
      {value}<Box component="span" sx={{ '@media (min-width: 900px)': visuallyHidden }}> {unit}</Box>
    </Box>
  );
}

export function HistoryMonth({ month, sessions }: { month: string; sessions: SessionSummary[] }) {
  const headingId = `history-${month}`;
  return (
    <Box component="section" aria-labelledby={headingId}>
      <Typography variant="h2" id={headingId} sx={{ mb: 1 }}>{monthName.format(atMidnight(`${month}-01`))}</Typography>
      <Box sx={{ ...surface, overflow: 'hidden' }}>
        <Box aria-hidden sx={{ ...columns, display: { xs: 'none', md: 'grid' }, py: 1, borderBottom: 1, borderColor: 'divider', color: 'text.secondary', typography: 'caption', fontWeight: 600 }}>
          <span>Date</span><span>Workout</span>
          {['Sets', 'Reps', 'Volume'].map((head) => <Box component="span" key={head} sx={{ textAlign: 'right' }}>{head}</Box>)}
        </Box>
        <Box component="ul" sx={rows}>
          {sessions.map((session) => (
            <li key={session.id}>
              <ButtonBase component={Link} to={`/history/${session.id}`}
                sx={{ ...columns, width: 1, minHeight: 56, py: 1.25, textAlign: 'left', '&:hover': { bgcolor: 'background.raised' }, '&.Mui-focusVisible': { outlineOffset: -2 } }}>
                <Box component="time" dateTime={session.sessionDate}
                  sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, columnGap: 0.75, color: 'text.secondary' }}>
                  <Typography component="span" variant="body2">{weekday.format(atMidnight(session.sessionDate))}</Typography>
                  <Typography component="span" variant="body2" color="text.primary" fontWeight={700}>{Number(session.sessionDate.slice(8))}</Typography>
                </Box>
                <Box component="span" sx={{ display: { xs: 'block', md: 'contents' }, minWidth: 0 }}>
                  <Typography component="span" fontWeight={700} sx={{ display: 'block', minWidth: 0, overflowWrap: 'anywhere' }}>{session.name}</Typography>
                  <Box component="span" sx={{ display: { xs: 'flex', md: 'contents' }, flexWrap: 'wrap', columnGap: 1.5, typography: 'body2', color: { xs: 'text.secondary', md: 'text.primary' } }}>
                    <Figure value={formatNumber(session.setCount)} unit={session.setCount === 1 ? 'set' : 'sets'} />
                    <Figure value={formatNumber(session.repCount)} unit={session.repCount === 1 ? 'rep' : 'reps'} />
                    <Figure value={formatKg(session.volume)} unit="volume" />
                  </Box>
                </Box>
              </ButtonBase>
            </li>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export function HistoryMonthSkeleton() {
  return (
    <>
      <Skeleton width="10rem" height={32} />
      <Box sx={{ ...surface, '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
        {[0, 1, 2].map((row) => (
          <Box key={row} sx={{ ...columns, py: 1.25 }}>
            <Skeleton />
            <Box>
              <Skeleton width="45%" />
              <Skeleton width="70%" sx={{ display: { md: 'none' } }} />
            </Box>
          </Box>
        ))}
      </Box>
    </>
  );
}
