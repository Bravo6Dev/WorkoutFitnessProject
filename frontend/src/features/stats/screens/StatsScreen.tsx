import { Alert, Box, Button, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { useCallback, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getRecords, getStats, type DateRange, type Stats } from '../../../api/stats';
import { PageHeader } from '../../../components/PageHeader';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useErrorFocus } from '../../../components/forms/useErrorFocus';
import { formatDateRange } from '../../../utils/dates';
import { localToday } from '../../../utils/sessionInput';
import { PeriodControl, type Period } from '../components/PeriodControl';
import { RecordsTable } from '../components/RecordsTable';
import { ExerciseProgress, WeeklyCharts } from '../components/StatsCharts';
import { TotalsStrip } from '../components/TotalsStrip';
import { useResults } from '../hooks/useResults';
import { lastDays, validateRange } from '../utils/dates';
import { chartGrid, totalsRow } from '../utils/layout';

function resolveRangeText(range: DateRange | undefined, stats: Stats | undefined, today: string) {
  if (range) return formatDateRange(range.from, range.to);
  const first = stats?.exercises.reduce<string | undefined>((earliest, { points }) => {
    const date = points[0]?.sessionDate;
    return date && (!earliest || date < earliest) ? date : earliest;
  }, undefined);
  return first ? formatDateRange(first, today) : 'All saved workout dates';
}

export function StatsScreen() {
  const today = localToday();
  const [period, setPeriod] = useState<Period>(30);
  const [custom, setCustom] = useState(() => lastDays(30, today));
  const [draft, setDraft] = useState(custom);
  const [fields, setFields] = useState<ReturnType<typeof validateRange>>({});
  const notify = useSnackbar();
  const focusError = useErrorFocus(false);
  const range = period === 'custom' ? custom : period === 'all' ? undefined : lastDays(period, today);
  const from = range?.from;
  const to = range?.to;
  const loadStats = useCallback((signal: AbortSignal) => getStats(from, to, signal), [from, to]);
  const stats = useResults(loadStats, 'Could not load statistics. Try again.');
  const records = useResults(getRecords, 'Could not load personal records. Try again.');

  // Earlier figures stay in view, marked as updating, so changing the period does not move the page.
  const shown = stats.loading ? stats.previous : stats.data;
  const updating = stats.loading && shown !== undefined;
  const noWorkouts = records.data?.length === 0;
  const emptyPeriod = period === 'all' ? '' : ' Try a longer period.';

  function selectPeriod(next: Period) {
    if (next === 'custom' && range) {
      setCustom(range);
      setDraft(range);
      setFields({});
    }
    setPeriod(next);
  }

  function applyRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateRange(draft, today);
    setFields(errors);
    if (Object.keys(errors).length) {
      focusError(event.currentTarget);
      return;
    }
    setCustom(draft);
    notify('Date range applied');
  }

  return (
    <Stack spacing={4}>
      <PageHeader title="Stats" />
      <Stack component="section" aria-label="Statistics period" spacing={1.5}>
        <PeriodControl value={period} onChange={selectPeriod} />
        {period === 'custom' && (
          <Stack component="form" noValidate onSubmit={applyRange} direction={{ xs: 'column', sm: 'row' }} gap={1.5} alignItems={{ sm: 'flex-start' }}>
            {(['from', 'to'] as const).map((field) => {
              const message = fields[field] ?? (draft[field] === custom[field] ? stats.error?.fields[field] : undefined);
              return <TextField key={field} type="date" label={field === 'from' ? 'From' : 'To'} required value={draft[field]}
                error={Boolean(message)} helperText={message}
                onChange={(event) => {
                  setDraft({ ...draft, [field]: event.target.value });
                  setFields({});
                }} slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today } }} />;
            })}
            <Button type="submit" variant="contained" loading={stats.loading} sx={{ minHeight: 56 }}>Apply dates</Button>
          </Stack>
        )}
        <Typography color="text.secondary" aria-live="polite">
          {resolveRangeText(range, stats.data, today)}{updating && ' · Updating…'}
        </Typography>
      </Stack>

      {stats.loading && !shown && <StatsSkeleton />}
      {stats.error && <Alert severity="error" action={<Button color="inherit" onClick={stats.retry}>Retry</Button>}>{stats.error.message}</Alert>}
      {shown && (
        <Stack spacing={4} aria-busy={updating} sx={{ opacity: updating ? 0.5 : 1, transition: 'opacity 160ms ease-out' }}>
          <TotalsStrip totals={shown.totals} />
          <Stack component="section" aria-labelledby="weekly-training-heading" spacing={1.5}>
            <Typography variant="h2" id="weekly-training-heading">Weekly training</Typography>
            {shown.totals.sessions > 0 ? <WeeklyCharts weeks={shown.weekly} /> : noWorkouts ? (
              <Stack alignItems="flex-start" spacing={1.5}>
                <Typography color="text.secondary">No workouts saved yet. Finish one to see your training here.</Typography>
                <Button component={Link} to="/" variant="outlined">Start a workout</Button>
              </Stack>
            ) : <Typography color="text.secondary">No workouts in this period.{emptyPeriod}</Typography>}
          </Stack>
          <Stack component="section" aria-labelledby="exercise-progress-heading" spacing={1.5}>
            <Typography variant="h2" id="exercise-progress-heading">Exercise progress</Typography>
            {shown.exercises.length > 0 ? <ExerciseProgress exercises={shown.exercises} />
              : <Typography color="text.secondary">{noWorkouts ? 'No exercise results yet.' : `No exercise results in this period.${emptyPeriod}`}</Typography>}
          </Stack>
        </Stack>
      )}

      <Stack component="section" aria-labelledby="personal-records-heading" spacing={1.5}>
        <Box>
          <Typography variant="h2" id="personal-records-heading">Personal records</Typography>
          <Typography color="text.secondary">All time, regardless of the selected period.</Typography>
        </Box>
        {records.loading && <Skeleton variant="rectangular" height={260} role="status" aria-label="Loading personal records" />}
        {records.error && <Alert severity="error" action={<Button color="inherit" onClick={records.retry}>Retry</Button>}>{records.error.message}</Alert>}
        {records.data && <RecordsTable records={records.data} />}
      </Stack>
    </Stack>
  );
}

function StatsSkeleton() {
  return (
    <Stack spacing={4} role="status" aria-label="Loading statistics">
      <Box sx={totalsRow}>
        {[0, 1, 2, 3].map((index) => (
          <Box key={index} sx={{ flex: '1 0 6rem', px: 2, py: 1 }}>
            <Skeleton width="60%" height={34} />
            <Skeleton width="40%" />
          </Box>
        ))}
      </Box>
      <Box sx={chartGrid}>
        <Skeleton variant="rectangular" height={260} />
        <Skeleton variant="rectangular" height={260} />
      </Box>
    </Stack>
  );
}
