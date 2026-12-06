import Close from '@mui/icons-material/Close';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { Alert, Box, Button, Checkbox, IconButton, InputAdornment, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import type { FieldErrors } from '../../../api/client';
import { SetFields } from '../../../components/session/SetFields';
import { touchTarget } from '../../../theme';
import { maxEntries } from '../../../utils/sessionInput';
import { MuscleGroupTag } from '../../library';
import { clampRestSeconds, restError, type WorkingExercise, type WorkingSet } from '../workoutDraft';

const touch = { width: touchTarget, height: touchTarget };
const desktopTarget = { display: { xs: 'none', sm: 'table-cell' }, whiteSpace: 'nowrap' } as const;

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
  const restId = `rest-${exercise.id}`;
  return (
    <Box component="section" aria-labelledby={`exercise-${exercise.id}`} sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', p: { xs: 1, sm: 2 } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mb: 1 }}>
        <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" gap={1} sx={{ minWidth: 0 }}>
          <Typography variant="h2" id={`exercise-${exercise.id}`} sx={{ overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
          <MuscleGroupTag name={exercise.muscleGroup.name} />
        </Stack>
        <IconButton color="error" disabled={disabled} onClick={onRemove} aria-label={`Remove exercise: ${exercise.name}`} sx={{ ...touch, flexShrink: 0 }}>
          <DeleteOutline fontSize="small" />
        </IconButton>
      </Stack>
      <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 1 }}>
        <Typography component="label" htmlFor={restId} variant="body2">Rest</Typography>
        <TextField id={restId} size="small" value={exercise.restSeconds} disabled={disabled} error={!!durationError}
          onChange={(event) => {
            const duration = event.target.value;
            if (duration === '') onRest('');
            else if (/^-?\d+$/.test(duration)) onRest(String(clampRestSeconds(Number(duration))));
          }}
          slotProps={{
            input: { endAdornment: <InputAdornment position="end">s</InputAdornment> },
            htmlInput: { inputMode: 'numeric', 'aria-label': `Rest in seconds for ${exercise.name}`, 'aria-describedby': durationError ? `${restId}-error` : undefined },
          }}
          sx={{ width: 88, '& input': { boxSizing: 'border-box', minHeight: touchTarget, textAlign: 'right', pl: 1 } }} />
      </Stack>
      {durationError && <Typography id={`${restId}-error`} variant="body2" color="error" sx={{ mb: 1 }}>{durationError}</Typography>}
      {exerciseError && <Alert severity="error">{exerciseError}</Alert>}
      <TableContainer role="region" aria-label={`${exercise.name} sets`} tabIndex={0}>
        <Table size="small" aria-label={`Working sets for ${exercise.name}`} sx={{ tableLayout: 'fixed', '& .MuiTableCell-root': { px: { xs: 0.5, sm: 1.5 } } }}>
          <TableHead><TableRow>
            <TableCell sx={{ width: 72 }}>Set</TableCell>
            <TableCell align="right" sx={{ ...desktopTarget, width: '24%' }}>Target</TableCell>
            <TableCell align="right">kg</TableCell>
            <TableCell align="right">Reps</TableCell>
            <TableCell align="center" sx={{ width: { xs: touchTarget + 8, sm: touchTarget + 24 } }}>Done</TableCell>
            <TableCell aria-label="Remove set" sx={{ width: { xs: touchTarget + 8, sm: touchTarget + 24 } }} />
          </TableRow></TableHead>
          <TableBody>
            {exercise.sets.map((set, index) => {
              const setPath = `${path}.sets.${set.id}`;
              return <TableRow key={set.id}>
                <TableCell component="th" scope="row">
                  {index + 1}
                  {set.target && <Typography component="span" variant="caption" color="text.secondary" sx={{ display: { xs: 'block', sm: 'none' }, whiteSpace: 'nowrap' }}>
                    {set.target.weight}×{set.target.reps}
                  </Typography>}
                </TableCell>
                <TableCell align="right" sx={{ ...desktopTarget, color: 'text.secondary' }}>{set.target ? `${set.target.weight} kg × ${set.target.reps}` : '—'}</TableCell>
                <SetFields set={set} label={`${exercise.name} set ${index + 1}`} path={setPath} fields={fields} disabled={disabled}
                  onChange={(field, value) => onSet(set.id, field, value)} />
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
