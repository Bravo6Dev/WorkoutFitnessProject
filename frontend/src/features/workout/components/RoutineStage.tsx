import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Routine, RoutineSummary } from '../../../api/routines';
import { ExerciseArt } from '../../../components/exercise/ExerciseArt';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { paneQuery, surface } from '../../../theme';
import { formatNumber, plural } from '../../../utils/formatNumber';
import type { RoutineDetails } from '../useRoutineDetails';

/** Rows a phone card shows before summing up the rest, so one long routine does not stretch the strip. */
const compactRows = 7;

function span(values: number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  return low === high ? formatNumber(low) : `${formatNumber(low)}–${formatNumber(high)}`;
}

function targetText(sets: Routine['exercises'][number]['sets']) {
  if (!sets.length) return 'No sets';
  const weights = sets.map((set) => set.targetWeight);
  return `${sets.length} × ${span(sets.map((set) => set.targetReps))}${weights.some(Boolean) ? `, ${span(weights)} kg` : ''}`;
}

/** One routine in the spotlight: what is in it and the button that starts it. */
export function RoutineStage({ routine, details, compact, resuming, onRetry }: {
  routine: RoutineSummary;
  details?: RoutineDetails;
  compact?: boolean;
  /** A workout is already running, so starting another is not the main action. */
  resuming: boolean;
  onRetry: () => void;
}) {
  const data = details?.data;
  const meta = `${plural(routine.exerciseCount, 'exercise')}, ${plural(routine.setCount, 'set')}`;
  const error = details?.error && <Alert severity="error" action={<Button color="inherit" onClick={onRetry}>Retry</Button>}>{details.error}</Alert>;
  const start = (
    <Button component={Link} to={`/workout?routineId=${routine.id}`} variant={resuming ? 'outlined' : 'contained'} fullWidth={compact} startIcon={<Play />}
      sx={{ minHeight: 56, px: compact ? 2 : 4, fontSize: '1.0625rem', minWidth: 0, maxWidth: '100%', overflowWrap: 'anywhere', textAlign: 'center', '& .lucide': { strokeWidth: 2.25 } }}>
      <Box component="span" sx={compact ? { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : undefined}>Start {routine.name}</Box>
    </Button>
  );
  const name = (size: string, lineHeight: number) => (
    <Typography component="h2" sx={{ fontSize: size, fontWeight: 750, letterSpacing: '-0.035em', lineHeight, overflowWrap: 'anywhere' }}>{routine.name}</Typography>
  );

  if (compact) {
    return (
      <Box sx={{ ...surface, p: 2, height: 1, display: 'flex', flexDirection: 'column' }}>
        {name('2rem', 1.05)}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: 2 }}>{meta}</Typography>
        <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1, alignContent: 'start', mb: 2 }}>
          {error || (data ? data.exercises.slice(0, compactRows).map(({ id, exercise, sets }) => (
            <Stack key={id} direction="row" alignItems="center" gap={1.5}>
              <ExerciseTile exercise={exercise} size={44} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" fontWeight={600} noWrap>{exercise.name}</Typography>
                <Typography variant="caption" component="p" color="text.secondary">{targetText(sets)}</Typography>
              </Box>
            </Stack>
          )) : <Loading rows={Math.min(routine.exerciseCount, compactRows)} />)}
          {data && data.exercises.length > compactRows && (
            <Typography variant="caption" color="text.secondary">and {plural(data.exercises.length - compactRows, 'more exercise')}</Typography>
          )}
        </Box>
        {start}
      </Box>
    );
  }

  return (
    <Box sx={{ ...surface, p: 4, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', [paneQuery]: { overflowY: 'auto' } }}>
      <Stack direction="row" alignItems="flex-end" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 4 }}>
        <Box sx={{ minWidth: 0 }}>
          {name('3.25rem', 1)}
          <Typography color="text.secondary" sx={{ mt: 1.5 }}>{meta}</Typography>
        </Box>
        {start}
      </Stack>
      {error || (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))', gap: 3 }}>
          {data ? data.exercises.map(({ id, exercise, sets }) => (
            <Box key={id} sx={{ minWidth: 0 }}>
              <ExerciseArt exercise={exercise} height={240} single />
              <Typography fontWeight={650} sx={{ mt: 1.25, overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
              <Typography variant="body2" color="text.secondary">{targetText(sets)}</Typography>
            </Box>
          )) : Array.from({ length: Math.min(routine.exerciseCount, 6) }, (_, index) => (
            <Box key={index} role={index ? undefined : 'status'} aria-label={index ? undefined : 'Loading exercises'}>
              <Skeleton variant="rectangular" height={240} />
              <Skeleton width="70%" sx={{ mt: 1.25 }} />
              <Skeleton width="45%" />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

function Loading({ rows }: { rows: number }) {
  return (
    <Box role="status" aria-label="Loading exercises" sx={{ display: 'grid', gap: 1 }}>
      {Array.from({ length: rows }, (_, index) => (
        <Stack key={index} direction="row" alignItems="center" gap={1.5}>
          <Skeleton variant="rounded" width={44} height={44} />
          <Box sx={{ flex: 1 }}>
            <Skeleton width="65%" />
            <Skeleton width="35%" />
          </Box>
        </Stack>
      ))}
    </Box>
  );
}
