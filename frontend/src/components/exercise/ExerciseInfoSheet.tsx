import { useEffect, useState, type ReactNode } from 'react';
import { Alert, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';
import { ApiError } from '../../api/client';
import { getExercise, type Exercise } from '../../api/exercises';
import { Sheet } from '../Sheet';
import { ExerciseArt } from './ExerciseArt';
import { illustrationOf, type ExerciseLook } from './exerciseLook';

type SheetExercise = ExerciseLook & { id: number; muscleGroup: Exercise['muscleGroup']; description?: string | null };

/** What an exercise is and how it looks. `actions` sit under the details. */
export function ExerciseInfoSheet({ exercise, onClose, actions }: {
  exercise: SheetExercise | null;
  onClose: () => void;
  actions?: ReactNode;
}) {
  // Kept while the sheet slides away.
  const [shown, setShown] = useState({ exercise, actions });
  if (exercise && (exercise !== shown.exercise || actions !== shown.actions)) setShown({ exercise, actions });
  return (
    <Sheet open={!!exercise} onClose={onClose} title={shown.exercise?.name ?? 'Exercise details'}>
      {shown.exercise && <ExerciseInfo key={shown.exercise.id} exercise={shown.exercise} />}
      {shown.actions}
    </Sheet>
  );
}

/** A running workout keeps no descriptions, so they are fetched when the caller has none. */
function ExerciseInfo({ exercise }: { exercise: SheetExercise }) {
  const [fetched, setFetched] = useState<Exercise>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const known = exercise.description !== undefined;

  useEffect(() => {
    if (known) return;
    const controller = new AbortController();
    setError('');
    getExercise(exercise.id, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setFetched(data); },
      (failure: unknown) => { if (!controller.signal.aborted) setError(failure instanceof ApiError ? failure.message : 'Could not load this exercise. Try again.'); },
    );
    return () => controller.abort();
  }, [exercise.id, known, attempt]);

  const details = known ? exercise : fetched;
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
