import { Box, Typography } from '@mui/material';
import type { Stats } from '../../../api/stats';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { totalsRow } from '../utils/layout';

export function TotalsStrip({ totals }: { totals: Stats['totals'] }) {
  const entries = [
    ['Workouts', formatNumber(totals.sessions)], ['Sets', formatNumber(totals.sets)],
    ['Reps', formatNumber(totals.reps)], ['Volume', formatKg(totals.volume)],
  ];

  return (
    <Box component="dl" aria-label="Period totals" sx={{ ...totalsRow, m: 0 }}>
      {entries.map(([title, value]) => (
        <Box key={title} sx={{ display: 'flex', flexDirection: 'column-reverse', justifyContent: 'flex-end', px: 2, py: 1,
          // Volume runs long, so narrow screens give it a row of its own.
          flex: { xs: title === 'Volume' ? '1 0 100%' : '1 0 auto', md: '1 1 0' },
        }}>
          <Typography component="dt" variant="body2" color="text.secondary">{title}</Typography>
          <Typography component="dd" sx={{ m: 0, fontSize: '1.75rem', fontWeight: 750, lineHeight: 1.2, letterSpacing: '-0.025em', overflowWrap: 'anywhere' }}>{value}</Typography>
        </Box>
      ))}
    </Box>
  );
}
