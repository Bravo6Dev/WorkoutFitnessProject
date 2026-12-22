import { useEffect, useState } from 'react';
import { Alert, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';
import { ApiError } from '../../../api/client';
import { getExercise, type Exercise } from '../../../api/exercises';
import { ExerciseArt } from '../../../components/exercise/ExerciseArt';
import { illustrationOf } from '../../../components/exercise/exerciseLook';
import { Sheet } from '../../../components/Sheet';
import type { WorkingExercise } from '../workoutDraft';

export function ExerciseInfoSheet({ exercise, onClose }: { exercise: WorkingExercise | null; onClose: () => void }) {
  // Kept while the sheet slides away.
  const [shown, setShown] = useState(exercise);
  if (exercise && exercise !== shown) setShown(exercise);
  return (
    <Sheet open={!!exercise} onClose={onClose} title={shown?.name ?? 'Exercise details'}>
      {shown && <ExerciseInfo key={shown.id} exercise={shown} />}
    </Sheet>
  );
}

/** A running workout keeps no descriptions, so they are fetched when asked for. */
function ExerciseInfo({ exercise }: { exercise: WorkingExercise }) {
  const [details, setDetails] = useState<Exercise>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    getExercise(exercise.id, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setDetails(data); },
      (failure: unknown) => { if (!controller.signal.aborted) setError(failure instanceof ApiError ? failure.message : 'Could not load this exercise. Try again.'); },
    );
    return () => controller.abort();
  }, [exercise.id, attempt]);

  const look = details ?? exercise;
  return (
    <Stack gap={2}>
      <ExerciseArt exercise={look} height={260} controls />
      <Stack direction="row" gap={1} flexWrap="wrap">
        <Chip size="small" label={look.muscleGroup.name} />
        {look.isSystem !== undefined && <Chip size="small" label={look.isSystem ? 'Shared' : 'Personal'} />}
      </Stack>
      {error ? <Alert severity="error" action={<Button color="inherit" onClick={() => setAttempt((value) => value + 1)}>Retry</Button>}>{error}</Alert>
        : !details ? <Skeleton height={48} role="status" aria-label="Loading description" />
          : details.description && <Typography sx={{ maxWidth: '65ch', overflowWrap: 'anywhere' }}>{details.description}</Typography>}
      {illustrationOf(look) && <Typography variant="caption" color="text.secondary">Illustration: Everkinetic, CC BY-SA 4.0, recoloured</Typography>}
    </Stack>
  );
}
