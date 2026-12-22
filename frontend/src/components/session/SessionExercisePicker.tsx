import { Box, Button } from '@mui/material';
import { ExercisePicker, type Exercise } from '../../features/library';
import { plural } from '../../utils/formatNumber';
import { maxEntries } from '../../utils/sessionInput';
import { useSnackbar } from '../feedback/snackbar-context';
import { Sheet } from '../Sheet';

export function SessionExercisePicker({ selection, excludedIds, onSelectionChange, onAdd }: {
  selection: Exercise[] | null;
  excludedIds: number[];
  onSelectionChange: (selection: Exercise[] | null) => void;
  onAdd: () => void;
}) {
  const notify = useSnackbar();
  const remaining = maxEntries - excludedIds.length;

  return (
    <Sheet open={selection !== null} onClose={() => onSelectionChange(null)} title="Add exercises"
      action={<Button variant="contained" fullWidth disabled={!selection?.length} onClick={onAdd}>
        {selection?.length ? `Add ${plural(selection.length, 'exercise')}` : 'Select exercises'}
      </Button>}>
      {selection && (
        <Box sx={{ minHeight: '55dvh' }}>
          <ExercisePicker selectedIds={selection.map(({ id }) => id)} excludedIds={excludedIds} onToggle={(exercise) => {
            if (selection.some(({ id }) => id === exercise.id)) onSelectionChange(selection.filter(({ id }) => id !== exercise.id));
            else if (selection.length < remaining) onSelectionChange([...selection, exercise]);
            else notify('Exercise limit reached. Deselect an exercise to choose another.', 'info');
          }} />
        </Box>
      )}
    </Sheet>
  );
}
