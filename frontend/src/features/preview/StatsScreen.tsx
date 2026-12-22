import { Box, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ExerciseTile } from '../../components/exercise/ExerciseTile';
import { PageHeader } from '../../components/PageHeader';
import { surface } from '../../theme';
import { formatDate, formatDateRange } from '../../utils/dates';
import { formatKg, formatNumber } from '../../utils/formatNumber';
import { PeriodControl } from '../stats/components/PeriodControl';
import { ExerciseProgress, WeeklyCharts } from '../stats/components/StatsCharts';
import { TotalsStrip } from '../stats/components/TotalsStrip';
import { records, stats } from './content';

export function StatsScreen() {
  return (
    <Stack spacing={4}>
      <PageHeader title="Stats" />
      <Stack spacing={1.5}>
        <PeriodControl value={30} onChange={() => {}} />
        <Typography color="text.secondary">{formatDateRange('2026-11-23', '2026-12-22')}</Typography>
      </Stack>
      <TotalsStrip totals={stats.totals} />
      <Stack component="section" spacing={1.5}>
        <Typography variant="h2">Weekly training</Typography>
        <WeeklyCharts weeks={stats.weekly} />
      </Stack>
      <Stack component="section" spacing={1.5}>
        <Typography variant="h2">Exercise progress</Typography>
        <ExerciseProgress exercises={stats.exercises} />
      </Stack>
      <Stack component="section" spacing={1.5}>
        <Box>
          <Typography variant="h2">Personal records</Typography>
          <Typography color="text.secondary">All time, regardless of the selected period.</Typography>
        </Box>
        <Box sx={{ ...surface, '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
          {records.map(({ exercise, bestWeight, bestReps, bestVolume }) => (
            <Box key={exercise.id} sx={{ p: 2 }}>
              <Stack direction="row" alignItems="center" gap={1.5}>
                <ExerciseTile exercise={exercise} size={48} />
                <Typography fontWeight={700}>{exercise.name}</Typography>
              </Stack>
              <Box sx={{ mt: 1.5, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))', gap: 1.5 }}>
                {[
                  ['Best weight', `${formatKg(bestWeight.value)} × ${formatNumber(bestWeight.reps)}`, bestWeight],
                  ['Best reps', `${formatNumber(bestReps.value)} reps @ ${formatKg(bestReps.weight)}`, bestReps],
                  ['Best set volume', formatKg(bestVolume.value), bestVolume],
                ].map(([label, value, best]) => typeof best === 'object' && (
                  <Box key={String(label)}>
                    <Typography variant="body2" color="text.secondary">{String(label)}</Typography>
                    <Typography fontWeight={700}>{String(value)}</Typography>
                    <Link component={RouterLink} to={`/history/${best.sessionId}`} variant="body2" color="text.secondary">{formatDate(best.sessionDate)}</Link>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Stack>
    </Stack>
  );
}
