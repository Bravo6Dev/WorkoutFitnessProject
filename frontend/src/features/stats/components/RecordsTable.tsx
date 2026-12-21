import { Alert, Autocomplete, Box, Button, Link, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { listExercises } from '../../../api/exercises';
import type { PersonalRecord } from '../../../api/stats';
import { EmptyState } from '../../../components/EmptyState';
import { touchTarget } from '../../../theme';
import { formatDate } from '../../../utils/dates';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { MuscleGroupTag } from '../../library';
import { useResults } from '../hooks/useResults';

type ExerciseOption = Pick<PersonalRecord['exercise'], 'id' | 'name' | 'deleted'>;

function loadLibrary(signal: AbortSignal) {
  return listExercises('', undefined, signal);
}

function RecordCell({ value, record }: { value: ReactNode; record: PersonalRecord['bestWeight' | 'bestReps' | 'bestVolume'] }) {
  return (
    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
      <Typography variant="body2" fontWeight={700}>{value}</Typography>
      <Link component={RouterLink} to={`/history/${record.sessionId}`} variant="body2" color="text.secondary" underline="hover"
        sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', minWidth: touchTarget, minHeight: touchTarget, '&:focus-visible': { textDecoration: 'underline' } }}>
        {formatDate(record.sessionDate)}
      </Link>
    </TableCell>
  );
}

export function RecordsTable({ records }: { records: PersonalRecord[] }) {
  const library = useResults(loadLibrary, 'Could not load the exercise library. Try again.');
  const [selected, setSelected] = useState<ExerciseOption | null>(null);
  const selectedRow = useRef<HTMLTableRowElement>(null);
  const hasSelectedRecord = !!selected && records.some(({ exercise }) => exercise.id === selected.id);
  const exercises = new Map<number, ExerciseOption>(records.map(({ exercise }) => [exercise.id, exercise]));
  for (const { id, name } of library.data ?? []) exercises.set(id, { id, name, deleted: false });
  const options = [...exercises.values()].sort((left, right) => left.name.localeCompare(right.name));

  useEffect(() => {
    selectedRow.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selected, hasSelectedRecord]);

  return (
    <Stack spacing={1.5}>
      <Autocomplete options={options} loading={library.loading} value={selected} onChange={(_, next) => setSelected(next)}
        getOptionKey={(exercise) => exercise.id} isOptionEqualToValue={(option, value) => option.id === value.id}
        getOptionLabel={(exercise) => exercise.deleted ? `${exercise.name} (Deleted)` : exercise.name}
        renderInput={(params) => <TextField {...params} label="Look up an exercise" helperText="See its personal records, or whether it has none yet." />} sx={{ maxWidth: 360 }} />
      {library.error && <Alert severity="error" action={<Button color="inherit" onClick={library.retry}>Retry</Button>}>{library.error.message}</Alert>}
      <Box role="status">
        {selected && !hasSelectedRecord && <Typography color="text.secondary">No results recorded for {selected.name} yet.</Typography>}
      </Box>
      {records.length === 0 ? <EmptyState message="No personal records yet. Finish a workout to set your first one." /> : (
        <TableContainer tabIndex={0} aria-label="Personal records table, scrolls horizontally on small screens" sx={{ bgcolor: 'background.paper', overflowX: 'auto' }}>
          <Table size="small" aria-label="All-time personal records" sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell>Exercise</TableCell>
                <TableCell align="right">Best weight</TableCell>
                <TableCell align="right">Best reps</TableCell>
                <TableCell align="right">Best set volume</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map(({ exercise, bestWeight, bestReps, bestVolume }) => {
                const highlighted = selected?.id === exercise.id;
                return (
                  <TableRow key={exercise.id} ref={highlighted ? selectedRow : undefined} selected={highlighted} aria-current={highlighted || undefined}>
                    <TableCell component="th" scope="row">
                      <Typography variant="body2" fontWeight={700}>{exercise.name}</Typography>
                      <MuscleGroupTag name={exercise.muscleGroup.name} />
                      {exercise.deleted && <Typography variant="caption" display="block" color="text.secondary">Deleted</Typography>}
                    </TableCell>
                    <RecordCell record={bestWeight} value={<>
                      {bestWeight.value === 0 ? <abbr title="Bodyweight (0 kg)">BW</abbr> : formatKg(bestWeight.value)} × {formatNumber(bestWeight.reps)}
                    </>} />
                    <RecordCell record={bestReps} value={`${formatNumber(bestReps.value)} reps @ ${bestReps.weight === 0 ? 'BW' : formatKg(bestReps.weight)}`} />
                    <RecordCell record={bestVolume} value={formatKg(bestVolume.value)} />
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  );
}
