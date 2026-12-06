import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { ExercisePicker, type Exercise } from '../../library';

interface Props {
  excludedIds: number[];
  remaining: number;
  onCancel: () => void;
  onAdd: (exercises: Exercise[]) => void;
}

export function RoutineExercisePicker({ excludedIds, remaining, onCancel, onAdd }: Props) {
  const [selected, setSelected] = useState<Exercise[]>([]);

  function toggle(exercise: Exercise) {
    setSelected((previous) => previous.some((item) => item.id === exercise.id)
      ? previous.filter((item) => item.id !== exercise.id)
      : previous.length < remaining ? [...previous, exercise] : previous);
  }

  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth="sm" aria-labelledby="routine-picker-title">
      <DialogTitle id="routine-picker-title">Add exercises</DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" role="status" sx={{ mb: 2 }}>
          {selected.length} of {remaining} selected.{selected.length === remaining && ' Selection limit reached.'}
        </Typography>
        <ExercisePicker selectedIds={selected.map(({ id }) => id)} excludedIds={excludedIds} onToggle={toggle} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="contained" disabled={!selected.length} onClick={() => onAdd(selected)}>Add selected</Button>
      </DialogActions>
    </Dialog>
  );
}
