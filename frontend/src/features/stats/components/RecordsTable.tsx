import { Alert, Autocomplete, Box, Button, Link, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ChevronDown, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { listExercises } from '../../../api/exercises';
import type { PersonalRecord } from '../../../api/stats';
import { EmptyState } from '../../../components/EmptyState';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { surface, touchTarget } from '../../../theme';
import { formatDate } from '../../../utils/dates';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { MuscleGroupTag } from '../../library';
import { useResults } from '../hooks/useResults';

type ExerciseOption = Pick<PersonalRecord['exercise'], 'id' | 'name' | 'deleted'>;

interface Best {
  label: string;
  value: React.ReactNode;
  record: PersonalRecord['bestWeight' | 'bestReps' | 'bestVolume'];
}

function loadLibrary(signal: AbortSignal) {
  return listExercises('', undefined, signal);
}

function weightText(weight: number) {
  return weight === 0 ? <abbr title="Bodyweight (0 kg)">BW</abbr> : formatKg(weight);
}

function bests({ bestWeight, bestReps, bestVolume }: PersonalRecord): Best[] {
  return [
    { label: 'Best weight', record: bestWeight, value: <>{weightText(bestWeight.value)} × {formatNumber(bestWeight.reps)}</> },
    { label: 'Best reps', record: bestReps, value: <>{formatNumber(bestReps.value)} reps @ {weightText(bestReps.weight)}</> },
    { label: 'Best set volume', record: bestVolume, value: formatKg(bestVolume.value) },
  ];
}

function WorkoutDateLink({ exercise, best: { label, record } }: { exercise: string; best: Best }) {
  const date = formatDate(record.sessionDate);
  return (
    <Link component={RouterLink} to={`/history/${record.sessionId}`} variant="body2" color="text.secondary" underline="always"
      aria-label={`${date}, ${label.toLowerCase()} for ${exercise}`}
      sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', minWidth: touchTarget, minHeight: touchTarget, textDecorationColor: 'currentColor' }}>
      {date}
    </Link>
  );
}

function ExerciseHeading({ record: { exercise }, isSystem, size }: { record: PersonalRecord; isSystem?: boolean; size: number }) {
  return (
    <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
      <ExerciseTile exercise={{ ...exercise, isSystem }} size={size} />
      <Box sx={{ minWidth: 0 }}>
        <Typography component="h3" variant="body1" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
        <Stack direction="row" flexWrap="wrap" alignItems="center" columnGap={1}>
          <MuscleGroupTag name={exercise.muscleGroup.name} />
          {exercise.deleted && <Typography variant="caption" color="text.secondary">Deleted</Typography>}
        </Stack>
      </Box>
    </Stack>
  );
}

export function RecordsTable({ records }: { records: PersonalRecord[] }) {
  const library = useResults(loadLibrary, 'Could not load the exercise library. Try again.');
  const [selected, setSelected] = useState<ExerciseOption | null>(null);
  const selectedRow = useRef<HTMLElement | null>(null);
  const wide = useMediaQuery(useTheme().breakpoints.up('md'), { noSsr: true });
  const hasSelectedRecord = !!selected && records.some(({ exercise }) => exercise.id === selected.id);
  const exercises = new Map<number, ExerciseOption>(records.map(({ exercise }) => [exercise.id, exercise]));
  const shared = new Set<number>();
  for (const { id, name, isSystem } of library.data ?? []) {
    exercises.set(id, { id, name, deleted: false });
    if (isSystem) shared.add(id);
  }
  const options = [...exercises.values()].sort((left, right) => left.name.localeCompare(right.name));

  useEffect(() => {
    selectedRow.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selected, hasSelectedRecord]);

  function rowProps(id: number) {
    const highlighted = selected?.id === id;
    return {
      ref: highlighted ? (node: HTMLElement | null) => { selectedRow.current = node; } : undefined,
      'aria-current': highlighted || undefined,
    };
  }

  const indicator = { width: touchTarget, height: touchTarget };

  return (
    <Stack spacing={1.5}>
      <Autocomplete options={options} loading={library.loading} value={selected} onChange={(_, next) => setSelected(next)}
        getOptionKey={(exercise) => exercise.id} isOptionEqualToValue={(option, value) => option.id === value.id}
        getOptionLabel={(exercise) => exercise.deleted ? `${exercise.name} (Deleted)` : exercise.name}
        popupIcon={<ChevronDown aria-hidden />} clearIcon={<X aria-hidden />}
        slotProps={{ popupIndicator: { sx: indicator }, clearIndicator: { sx: indicator } }}
        renderInput={(params) => <TextField {...params} label="Look up an exercise" helperText="See its personal records, or whether it has none yet." />}
        sx={{
          maxWidth: 360,
          // Room for the two full-size buttons.
          '& .MuiOutlinedInput-root.MuiOutlinedInput-root': { pr: `${touchTarget * 2 + 12}px` },
          '& .MuiAutocomplete-endAdornment.MuiAutocomplete-endAdornment': { top: 0, bottom: 0, transform: 'none', right: 6, display: 'flex', alignItems: 'center' },
        }} />
      {library.error && <Alert severity="error" action={<Button color="inherit" onClick={library.retry}>Retry</Button>}>{library.error.message}</Alert>}
      <Box role="status">
        {selected && !hasSelectedRecord && <Typography color="text.secondary">No results recorded for {selected.name} yet.</Typography>}
      </Box>
      {records.length === 0 ? <EmptyState message="No personal records yet. Finish a workout to set your first one." /> : wide ? (
        <TableContainer sx={{ bgcolor: 'background.paper' }}>
          <Table aria-label="All-time personal records">
            <TableHead>
              <TableRow>
                <TableCell>Exercise</TableCell>
                <TableCell align="right">Best weight</TableCell>
                <TableCell align="right">Best reps</TableCell>
                <TableCell align="right">Best set volume</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.exercise.id} selected={selected?.id === record.exercise.id} {...rowProps(record.exercise.id)}>
                  <TableCell component="th" scope="row">
                    <ExerciseHeading record={record} isSystem={shared.has(record.exercise.id)} size={44} />
                  </TableCell>
                  {bests(record).map((best) => (
                    <TableCell key={best.label} align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Typography fontWeight={700}>{best.value}</Typography>
                      <WorkoutDateLink exercise={record.exercise.name} best={best} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Box component="ul" aria-label="All-time personal records" sx={{ ...surface, listStyle: 'none', m: 0, p: 0, overflow: 'hidden' }}>
          {records.map((record) => (
            <Box component="li" key={record.exercise.id} {...rowProps(record.exercise.id)}
              sx={{ px: 2, py: 1.5, '& + li': { borderTop: 1, borderColor: 'divider' }, '&[aria-current]': { bgcolor: 'background.raised' } }}>
              <ExerciseHeading record={record} isSystem={shared.has(record.exercise.id)} size={48} />
              <Box component="dl" sx={{ m: 0, mt: 1 }}>
                {bests(record).map((best) => (
                  <Box key={best.label} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 2, py: 0.25 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="dt" variant="caption" color="text.secondary">{best.label}</Typography>
                      <Typography component="dd" fontWeight={700} sx={{ m: 0, overflowWrap: 'anywhere' }}>{best.value}</Typography>
                    </Box>
                    <Box component="dd" sx={{ m: 0, ml: 'auto' }}>
                      <WorkoutDateLink exercise={record.exercise.name} best={best} />
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Stack>
  );
}
