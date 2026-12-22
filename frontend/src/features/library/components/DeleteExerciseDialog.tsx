import { useEffect, useState } from 'react';
import { Alert } from '@mui/material';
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (exercise) setError(null); }, [exercise]);

  async function confirm() {
    if (!exercise || pending) return;
    setPending(true);
    setError(null);
    try {
      await deleteExercise(exercise.id);
      onDeleted(exercise.id);
      notify('Exercise permanently removed');
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Could not delete the exercise. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <ConfirmDialog
      open={exercise !== null}
      title={exercise ? `Delete ${exercise.name}?` : 'Delete exercise?'}
      description="This exercise will be permanently removed from your library."
      confirmLabel="Delete exercise"
      pending={pending}
      onCancel={onCancel}
      onConfirm={() => void confirm()}
    >
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
    </ConfirmDialog>
  );
}
