import { Alert, Box, Stack, Typography } from '@mui/material';
import type { Routine } from '../../../api/routines';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { formatKg } from '../../../utils/formatNumber';

type Item = Routine['exercises'][number];

function restLabel(seconds: number) {
  if (!seconds) return 'No rest timer';
  return `Rest ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function Targets({ sets }: { sets: Item['sets'] }) {
  const [first] = sets;
  if (sets.every((set) => set.targetReps === first.targetReps && set.targetWeight === first.targetWeight)) {
    return <Typography fontWeight={600}>{sets.length} × {first.targetReps} at {formatKg(first.targetWeight)}</Typography>;
  }
  return (
    <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {sets.map((set) => (
        <Stack component="li" key={set.position} direction="row" gap={1.5}>
          <Typography color="text.secondary" sx={{ minWidth: '3.5rem' }}>Set {set.position}</Typography>
          <Typography fontWeight={600}>{set.targetReps} at {formatKg(set.targetWeight)}</Typography>
        </Stack>
      ))}
    </Box>
  );
}

export function RoutineExerciseSummary({ item: { id, exercise, restSeconds, sets } }: { item: Item }) {
  const titleId = `routine-exercise-${id}`;
  return (
    <Box component="li" aria-labelledby={titleId}
      sx={{ p: 2, display: 'grid', gridTemplateColumns: { xs: '56px minmax(0, 1fr)', md: '80px minmax(0, 1fr) minmax(12rem, auto)' }, columnGap: { xs: 1.5, md: 2.5 }, rowGap: 1, alignItems: 'start' }}>
      <Box sx={{ display: { md: 'none' } }}><ExerciseTile exercise={exercise} size={56} /></Box>
      <Box sx={{ display: { xs: 'none', md: 'block' } }}><ExerciseTile exercise={exercise} size={80} /></Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h2" id={titleId}>{exercise.name}</Typography>
        <Typography variant="body2" color="text.secondary">{exercise.muscleGroup.name} · {restLabel(restSeconds)}</Typography>
      </Box>
      <Box sx={{ gridColumn: { xs: 2, md: 3 } }}><Targets sets={sets} /></Box>
      {exercise.deleted && <Alert severity="warning" sx={{ gridColumn: '1 / -1' }}>This exercise is no longer available. Remove it when editing this routine.</Alert>}
    </Box>
  );
}
