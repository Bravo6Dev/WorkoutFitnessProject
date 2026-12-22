import { useEffect, useState } from 'react';
import { Alert, Box } from '@mui/material';
import { ApiError } from '../../../api/client';
import { deleteExercise, type Exercise } from '../../../api/exercises';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { useSnackbar } from '../../../components/feedback/snackbar-context';

export function DeleteExerciseDialog({ exercise, onCancel, onDeleted }: {
  exercise: Exercise | null;
  onCancel: () => void;
  onDeleted: (id: number) => void;
}) {
  const notify = useSnackbar();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ message: string; routines: string[] } | null>(null);

  useEffect(() => { if (exercise) setError(null); }, [exercise]);

  async function confirm() {
    if (!exercise || pending) return;
    setPending(true);
    setError(null);
    try {
      const { mode } = await deleteExercise(exercise.id);
      onDeleted(exercise.id);
      notify(mode === 'hard'
        ? 'Exercise permanently removed'
        : 'Exercise hidden from the library and kept in workout history');
    } catch (failure) {
      setError(failure instanceof ApiError
        ? { message: failure.message, routines: failure.status === 409 ? failure.details.routines ?? [] : [] }
        : { message: 'Could not delete the exercise. Please try again.', routines: [] });
    } finally {
      setPending(false);
    }
  }

  return (
    <ConfirmDialog
      open={exercise !== null}
      title={exercise ? `Delete ${exercise.name}?` : 'Delete exercise?'}
      description="Exercises used in a routine must be removed from the routine first. If this exercise appears in workout history, it will be hidden from the library and kept in those workouts. Otherwise, it will be permanently removed."
      confirmLabel="Delete exercise"
      pending={pending}
      onCancel={onCancel}
      onConfirm={() => void confirm()}
    >
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error.message}
          {error.routines.length > 0 && (
            <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2.5, overflowWrap: 'anywhere' }}>
              {error.routines.map((name, index) => <li key={index}>{name}</li>)}
            </Box>
          )}
        </Alert>
      )}
    </ConfirmDialog>
  );
}
