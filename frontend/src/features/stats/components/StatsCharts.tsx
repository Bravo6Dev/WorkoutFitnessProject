import { Box, MenuItem, Stack, TextField, Typography, useTheme, type Theme } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { axisClasses } from '@mui/x-charts/ChartsAxis';
import { chartsGridClasses } from '@mui/x-charts/ChartsGrid';
import { LineChart } from '@mui/x-charts/LineChart';
import { useState } from 'react';
import type { Stats } from '../../../api/stats';
import { EmptyState } from '../../../components/EmptyState';
import { surface } from '../../../theme';
import { formatDate, formatShortDate } from '../../../utils/dates';
import { formatKg, formatNumber } from '../../../utils/formatNumber';

const chartGrid = { display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } };
const chartSurface = { ...surface, pt: 2 };
const chartMargin = { left: 65, right: 24, top: 12, bottom: 36 };
const chartSx = ({ palette }: Theme) => ({
  [`& .${chartsGridClasses.line}`]: { stroke: palette.divider, strokeWidth: 1 },
  [`& .${axisClasses.line}`]: { stroke: palette.divider, strokeWidth: 1 },
  [`& .${axisClasses.tickLabel}`]: { fill: palette.text.secondary },
});

export function WeeklyCharts({ weeks, hasWorkouts }: { weeks: Stats['weekly']; hasWorkouts: boolean }) {
  const { palette } = useTheme();
  const visibleWeeks = hasWorkouts ? weeks : [];

  return (
    <Stack spacing={1}>
      <Box sx={chartGrid}>
        {([
          { metric: 'sessions', title: 'Weekly workouts', format: formatNumber },
          { metric: 'volume', title: 'Weekly volume (kg)', format: formatKg },
        ] as const).map(({ metric, title, format }) => (
          <Box key={metric} sx={chartSurface}>
            <Typography variant="h3" sx={{ px: 2 }}>{title}</Typography>
            <BarChart title={title} height={205} margin={chartMargin} grid={{ horizontal: true }} sx={chartSx} skipAnimation
              slotProps={{ legend: { hidden: true }, noDataOverlay: { message: 'No workouts in this period' } }}
              xAxis={[{ scaleType: 'band', disableTicks: true, data: visibleWeeks.map(({ weekStart }) => weekStart), valueFormatter: (date, context) => context.location === 'tick' ? formatShortDate(date) : formatDate(date) }]}
              yAxis={[{ min: 0, disableTicks: true, tickMinStep: metric === 'sessions' ? 1 : undefined }]}
              series={[{ label: title, data: visibleWeeks.map((week) => week[metric]), color: palette.primary.main, valueFormatter: (value) => value === null ? '' : format(value) }]} />
          </Box>
        ))}
      </Box>
    </Stack>
  );
}

export function ExerciseProgress({ exercises }: { exercises: Stats['exercises'] }) {
  const { palette } = useTheme();
  const [selectedId, setSelectedId] = useState<number>();
  const selected = exercises.find(({ exercise }) => exercise.id === selectedId) ?? exercises[0];

  if (!selected) return <EmptyState message="No results yet for this period. Choose another period or finish a workout." />;

  const { points } = selected;
  const dates = new Map(points.map(({ sessionId, sessionDate }) => [sessionId, sessionDate]));

  return (
    <Stack spacing={2}>
      <TextField select label="Exercise" value={selected.exercise.id}
        onChange={(event) => setSelectedId(Number(event.target.value))} sx={{ maxWidth: 360 }}>
        {exercises.map(({ exercise }) => (
          <MenuItem key={exercise.id} value={exercise.id}>{exercise.name}{exercise.deleted && ' (Deleted)'}</MenuItem>
        ))}
      </TextField>
      <Box sx={chartGrid}>
        {([
          { metric: 'maxWeight', title: 'Max weight (kg)' },
          { metric: 'volume', title: 'Exercise volume (kg)' },
        ] as const).map(({ metric, title }) => (
          <Box key={metric} sx={chartSurface}>
            <Typography variant="h3" sx={{ px: 2 }}>{title}</Typography>
            <LineChart title={`${selected.exercise.name}: ${title} by workout date`} height={205} margin={chartMargin} grid={{ horizontal: true }} sx={chartSx} slotProps={{ legend: { hidden: true } }} skipAnimation
              xAxis={[{ scaleType: 'point', disableTicks: true, data: points.map(({ sessionId }) => sessionId), valueFormatter: (sessionId, context) => {
                const date = dates.get(sessionId);
                if (!date) return '';
                return context.location === 'tick' ? formatShortDate(date) : `${formatDate(date)} · Workout ${sessionId}`;
              } }]}
              yAxis={[{ min: 0, disableTicks: true }]}
              series={[{ label: title, data: points.map((point) => point[metric]), color: palette.primary.main, curve: 'linear', valueFormatter: (value) => value === null ? '' : formatKg(value) }]} />
          </Box>
        ))}
      </Box>
    </Stack>
  );
}
