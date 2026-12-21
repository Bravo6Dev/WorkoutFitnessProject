import { Alert, Box, Button, Skeleton, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useCallback, useState, type FormEvent } from 'react';
import { getRecords, getStats, type DateRange, type Stats } from '../../../api/stats';
import { PageHeader } from '../../../components/PageHeader';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useErrorFocus } from '../../../components/forms/useErrorFocus';
import { formatDateRange } from '../../../utils/dates';
import { surface } from '../../../theme';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { localToday } from '../../../utils/sessionInput';
import { RecordsTable } from '../components/RecordsTable';
import { ExerciseProgress, WeeklyCharts } from '../components/StatsCharts';
import { useResults } from '../hooks/useResults';
import { lastDays, validateRange } from '../utils/dates';

type Period = 7 | 30 | 90 | 'all' | 'custom';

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

  function selectPeriod(next: Period | null) {
    if (next === null) return;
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
    <Stack spacing={3}>
      <PageHeader title="Stats" />
      <Stack component="section" aria-label="Statistics period" spacing={1.5}>
        <ToggleButtonGroup exclusive value={period} onChange={(_, next: Period | null) => selectPeriod(next)}
          aria-label="Workout period" size="small" color="primary"
          sx={{ alignSelf: 'flex-start', maxWidth: '100%', '& .MuiToggleButton-root': { minHeight: 44, px: { xs: 0.75, sm: 1.5 }, lineHeight: 1.2 } }}>
          <ToggleButton value={7}>7 days</ToggleButton>
          <ToggleButton value={30}>30 days</ToggleButton>
          <ToggleButton value={90}>90 days</ToggleButton>
          <ToggleButton value="all">All time</ToggleButton>
          <ToggleButton value="custom">Custom</ToggleButton>
        </ToggleButtonGroup>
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
            <Button type="submit" variant="contained" loading={stats.loading}>Apply dates</Button>
          </Stack>
        )}
        <Typography color="text.secondary" aria-live="polite">{resolveRangeText(range, stats.data, today)}</Typography>
      </Stack>

      {stats.loading && <Skeleton variant="rectangular" height={260} role="status" aria-label="Loading statistics" />}
      {stats.error && <Alert severity="error" action={<Button color="inherit" onClick={stats.retry}>Retry</Button>}>{stats.error.message}</Alert>}
      {stats.data && (
        <>
          <TotalsStrip totals={stats.data.totals} />
          <WeeklyCharts weeks={stats.data.weekly} hasWorkouts={stats.data.totals.sessions > 0} />
          <Stack component="section" aria-labelledby="exercise-progress-heading" spacing={1.5}>
            <Typography variant="h2" id="exercise-progress-heading">Exercise progress</Typography>
            <ExerciseProgress exercises={stats.data.exercises} />
          </Stack>
        </>
      )}

      <Stack component="section" aria-labelledby="personal-records-heading" spacing={1.5}>
        <Box>
          <Typography variant="h2" id="personal-records-heading">Personal records</Typography>
          <Typography color="text.secondary">All time, regardless of the selected period.</Typography>
        </Box>
        {records.loading && <Skeleton variant="rectangular" height={130} role="status" aria-label="Loading personal records" />}
        {records.error && <Alert severity="error" action={<Button color="inherit" onClick={records.retry}>Retry</Button>}>{records.error.message}</Alert>}
        {records.data && <RecordsTable records={records.data} />}
      </Stack>
    </Stack>
  );
}

function TotalsStrip({ totals }: { totals: Stats['totals'] }) {
  const entries = [
    ['Workouts', formatNumber(totals.sessions)], ['Sets', formatNumber(totals.sets)],
    ['Reps', formatNumber(totals.reps)], ['Volume', formatKg(totals.volume)],
  ];

  return (
    <Box component="dl" aria-label="Period totals" sx={{
      display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
      ...surface, m: 0, py: 1,
    }}>
      {entries.map(([title, value]) => (
        <Box key={title} sx={{ px: 2, py: 1 }}>
          <Typography component="dt" variant="caption" color="text.secondary">{title}</Typography>
          <Typography component="dd" variant="h2" sx={{ m: 0, overflowWrap: 'anywhere' }}>{value}</Typography>
        </Box>
      ))}
    </Box>
  );
}
