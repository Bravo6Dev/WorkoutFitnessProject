import { Box, MenuItem, Stack, TextField, useTheme } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { LineChart, markElementClasses } from '@mui/x-charts/LineChart';
import { useState } from 'react';
import type { Stats } from '../../../api/stats';
import { formatDate, formatShortDate } from '../../../utils/dates';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { axisFormat, chartHeight, chartMargin, chartSx, tickLabelStyle, tooltipProps, useWidth } from '../utils/charts';
import { chartGrid } from '../utils/layout';
import { ChartPanel } from './ChartPanel';

const maxBarWidth = 24;

export function WeeklyCharts({ weeks }: { weeks: Stats['weekly'] }) {
  return (
    <Box sx={chartGrid}>
      <WeeklyChart weeks={weeks} metric="sessions" title="Weekly workouts" column="Workouts" format={formatNumber} />
      <WeeklyChart weeks={weeks} metric="volume" title="Weekly volume (kg)" column="Volume" format={formatKg} />
    </Box>
  );
}

function WeeklyChart({ weeks, metric, title, column, format }: {
  weeks: Stats['weekly'];
  metric: 'sessions' | 'volume';
  title: string;
  column: string;
  format: (value: number) => string;
}) {
  const { palette } = useTheme();
  const [ref, width] = useWidth();
  const values = weeks.map((week) => week[metric]);
  const step = (width - chartMargin.left - chartMargin.right) / weeks.length;
  // Built outside the JSX because the chart's axis type does not list the band gap it accepts.
  const weekAxis = {
    scaleType: 'band' as const, disableTicks: true, tickLabelStyle, data: weeks.map(({ weekStart }) => weekStart),
    categoryGapRatio: step > 0 ? Math.max(0.3, 1 - maxBarWidth / step) : 0.5,
    valueFormatter: (date: string, context: { location: string }) => context.location === 'tick' ? formatShortDate(date) : `Week of ${formatDate(date)}`,
  };

  return (
    <ChartPanel title={title} table={{
      name: `${title} by week starting date`,
      columns: ['Week starting', column],
      rows: weeks.map((week) => ({ key: week.weekStart, label: formatDate(week.weekStart), value: format(week[metric]) })),
    }}>
      <Box ref={ref}>
        <BarChart height={chartHeight} margin={chartMargin} grid={{ horizontal: true }} sx={chartSx} skipAnimation borderRadius={4}
          slotProps={{ legend: { hidden: true }, popper: tooltipProps }}
          xAxis={[weekAxis]}
          yAxis={[{ min: 0, disableTicks: true, tickLabelStyle, tickMinStep: metric === 'sessions' ? 1 : undefined, valueFormatter: axisFormat(values) }]}
          series={[{ label: column, data: values, color: palette.primary.main, valueFormatter: (value) => value === null ? '' : format(value) }]} />
      </Box>
    </ChartPanel>
  );
}

export function ExerciseProgress({ exercises }: { exercises: Stats['exercises'] }) {
  const [selectedId, setSelectedId] = useState<number>();
  const selected = exercises.find(({ exercise }) => exercise.id === selectedId) ?? exercises[0];

  return (
    <Stack spacing={2}>
      <TextField select label="Exercise" value={selected.exercise.id}
        onChange={(event) => setSelectedId(Number(event.target.value))} sx={{ maxWidth: 360 }}>
        {exercises.map(({ exercise }) => (
          <MenuItem key={exercise.id} value={exercise.id} sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
            {exercise.name}{exercise.deleted && ' (Deleted)'}
          </MenuItem>
        ))}
      </TextField>
      <Box sx={chartGrid}>
        <ProgressChart selected={selected} metric="maxWeight" title="Max weight (kg)" column="Max weight" />
        <ProgressChart selected={selected} metric="volume" title="Exercise volume (kg)" column="Exercise volume" />
      </Box>
    </Stack>
  );
}

function ProgressChart({ selected: { exercise, points }, metric, title, column }: {
  selected: Stats['exercises'][number];
  metric: 'maxWeight' | 'volume';
  title: string;
  column: string;
}) {
  const { palette } = useTheme();
  const dates = new Map(points.map(({ sessionId, sessionDate }) => [sessionId, sessionDate]));
  const values = points.map((point) => point[metric]);

  return (
    <ChartPanel title={title} note={`Latest ${formatKg(values[values.length - 1])}`} table={{
      name: `${exercise.name}: ${title} by workout date`,
      columns: ['Workout date', column],
      rows: points.map((point) => ({ key: point.sessionId, label: formatDate(point.sessionDate), value: formatKg(point[metric]) })),
    }}>
      <LineChart height={chartHeight} margin={chartMargin} grid={{ horizontal: true }} skipAnimation
        sx={[chartSx, { [`& .${markElementClasses.root}`]: { fill: palette.primary.main, stroke: palette.background.paper, strokeWidth: 2 } }]}
        slotProps={{ legend: { hidden: true }, popper: tooltipProps }}
        xAxis={[{ scaleType: 'point', disableTicks: true, tickLabelStyle, data: points.map(({ sessionId }) => sessionId), valueFormatter: (sessionId, context) => {
          const date = dates.get(sessionId);
          if (!date) return '';
          return context.location === 'tick' ? formatShortDate(date) : `${formatDate(date)} · Workout ${sessionId}`;
        } }]}
        yAxis={[{ min: 0, max: values.every((value) => value === 0) ? 1 : undefined, disableTicks: true, tickLabelStyle, valueFormatter: axisFormat(values) }]}
        series={[{ label: column, data: values, color: palette.primary.main, curve: 'linear', valueFormatter: (value) => value === null ? '' : formatKg(value) }]} />
    </ChartPanel>
  );
}
