import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { useId } from 'react';
import { ExercisePicker, type Exercise } from '../../features/library';
import { maxEntries } from '../../utils/sessionInput';
import { useSnackbar } from '../feedback/snackbar-context';

export function SessionExercisePicker({ selection, excludedIds, onSelectionChange, onAdd }: {
  selection: Exercise[] | null;
  excludedIds: number[];
  onSelectionChange: (selection: Exercise[] | null) => void;
  onAdd: () => void;
}) {
  const titleId = useId();
  const notify = useSnackbar();
  const remaining = maxEntries - excludedIds.length;
  const close = () => onSelectionChange(null);

  return (
    <Dialog open={selection !== null} onClose={close} fullWidth maxWidth="sm" aria-labelledby={titleId}>
      <DialogTitle id={titleId}>Add exercises</DialogTitle>
      {selection && (
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{selection.length} of {remaining} available slots selected</Typography>
          <ExercisePicker selectedIds={selection.map(({ id }) => id)} excludedIds={excludedIds} onToggle={(exercise) => {
            if (selection.some(({ id }) => id === exercise.id)) onSelectionChange(selection.filter(({ id }) => id !== exercise.id));
            else if (selection.length < remaining) onSelectionChange([...selection, exercise]);
            else notify('Exercise limit reached. Deselect an exercise to choose another.', 'info');
          }} />
        </DialogContent>
      )}
      <DialogActions>
        <Button onClick={close}>Cancel</Button>
        <Button variant="contained" disabled={!selection?.length} onClick={onAdd}>Add selected</Button>
      </DialogActions>
    </Dialog>
  );
}
