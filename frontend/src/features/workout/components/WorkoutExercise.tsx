import Close from '@mui/icons-material/Close';
import { Alert, Box, Button, Checkbox, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import type { FieldErrors } from '../../../api/client';
import { MuscleGroupTag } from '../../library';
import { maxEntries, restError, type WorkingExercise, type WorkingSet } from '../workoutDraft';

const touch = { width: 44, height: 44 };

export function WorkoutExercise({ exercise, disabled, fields, onRest, onSet, onDone, onAddSet, onRemoveSet, onRemove }: {
  exercise: WorkingExercise;
  disabled: boolean;
  fields: FieldErrors;
  onRest: (value: string) => void;
  onSet: (setId: number, field: 'weight' | 'reps', value: string) => void;
  onDone: (set: WorkingSet) => void;
  onAddSet: () => void;
  onRemoveSet: (setId: number) => void;
  onRemove: () => void;
}) {
  const path = `exercises.${exercise.id}`;
  const exerciseError = fields[`${path}.exerciseId`] || fields[`${path}.sets`] || fields[path];
  const durationError = restError(exercise.restSeconds);
  return (
    <Box component="section" aria-labelledby={`exercise-${exercise.id}`} sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', p: { xs: 1, sm: 2 } }}>
      <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 1 }}>
        <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" gap={1}>
          <Typography variant="h2" id={`exercise-${exercise.id}`} sx={{ overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
          <MuscleGroupTag name={exercise.muscleGroup.name} />
        </Stack>
        <Button color="error" disabled={disabled} onClick={onRemove} aria-label={`Remove ${exercise.name}`}>Remove exercise</Button>
      </Stack>
      <TextField size="small" label="Rest (seconds)" value={exercise.restSeconds} disabled={disabled} error={!!durationError}
        helperText={durationError} onChange={(event) => onRest(event.target.value)}
        slotProps={{ htmlInput: { inputMode: 'numeric', 'aria-label': `Rest in seconds for ${exercise.name}` } }}
        sx={{ width: 180, mb: 1, '& input': { minHeight: 27 } }} />
      {exerciseError && <Alert severity="error">{exerciseError}</Alert>}
      <TableContainer role="region" aria-label={`${exercise.name} sets`} tabIndex={0}>
        <Table size="small" aria-label={`Working sets for ${exercise.name}`} sx={{ minWidth: 290, '& .MuiTableCell-root': { px: { xs: 0.5, sm: 1.5 } } }}>
          <TableHead><TableRow>
            <TableCell>Set #</TableCell><TableCell>Target</TableCell><TableCell>kg</TableCell><TableCell>Reps</TableCell><TableCell align="center">Done</TableCell><TableCell aria-label="Remove set" />
          </TableRow></TableHead>
          <TableBody>
            {exercise.sets.map((set, index) => {
              const setPath = `${path}.sets.${set.id}`;
              return <TableRow key={set.id}>
                <TableCell component="th" scope="row">{index + 1}</TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{set.target ? `${set.target.weight} kg Ã— ${set.target.reps}` : 'â€”'}</TableCell>
                {(['weight', 'reps'] as const).map((field) => (
                  <TableCell key={field} sx={{ width: { xs: '23%', sm: '20%' }, verticalAlign: 'top' }}>
                    <TextField size="small" fullWidth disabled={disabled} value={set[field]} error={!!fields[`${setPath}.${field}`]}
                      helperText={fields[`${setPath}.${field}`]} onChange={(event) => onSet(set.id, field, event.target.value)}
                      slotProps={{ htmlInput: { inputMode: field === 'weight' ? 'decimal' : 'numeric', 'aria-label': `${exercise.name} set ${index + 1} ${field === 'weight' ? 'weight in kg' : 'reps'}` } }}
                      sx={{ '& input': { minHeight: 27, px: { xs: 0.75, sm: 1.5 } }, '& .MuiFormHelperText-root': { mx: 0 } }} />
                  </TableCell>
                ))}
                <TableCell align="center"><Checkbox checked={set.done} disabled={disabled} sx={touch} onChange={() => onDone(set)}
                  slotProps={{ input: { 'aria-label': `${exercise.name} set ${index + 1} done` } }} /></TableCell>
                <TableCell align="center"><IconButton sx={touch} disabled={disabled} aria-label={`Remove ${exercise.name} set ${index + 1}`} onClick={() => onRemoveSet(set.id)}><Close fontSize="small" /></IconButton></TableCell>
              </TableRow>;
            })}
          </TableBody>
        </Table>
      </TableContainer>
      {exercise.sets.length === 0 && <Typography color="text.secondary" sx={{ p: 1 }}>Add a set to record your performance.</Typography>}
      <Button disabled={disabled || exercise.sets.length >= maxEntries} onClick={onAddSet}>Add set</Button>
      {exercise.sets.length >= maxEntries && <Typography variant="caption" color="text.secondary">50-set limit reached</Typography>}
    </Box>
  );
}
