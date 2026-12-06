import Add from '@mui/icons-material/Add';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import Close from '@mui/icons-material/Close';
import { Alert, Box, Button, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import type { FieldErrors } from '../../../api/client';
import { MuscleGroupTag } from '../../library/components/MuscleGroupTag';
import { moveItem, routineLimit, type ExerciseDraft, type SetDraft } from '../routineDraft';

interface Props {
  entry: ExerciseDraft;
  index: number;
  count: number;
  pending: boolean;
  errors: FieldErrors;
  onChange: (entry: ExerciseDraft, field?: string) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  nextSetKey: () => number;
}

const touchTarget = { width: 44, height: 44 };

export function RoutineExerciseEditor({ entry, index, count, pending, errors, onChange, onMove, onRemove, nextSetKey }: Props) {
  const { exercise, restSeconds, sets } = entry;
  const path = `exercises.${index}`;
  const titleId = `routine-editor-exercise-${exercise.id}`;
  const exerciseError = errors[`${path}.exerciseId`] || errors[path];

  function changeSet(setIndex: number, field: 'targetWeight' | 'targetReps', value: string) {
    const next = sets.map((set, position) => position === setIndex ? { ...set, [field]: value } : set);
    onChange({ ...entry, sets: next }, `${path}.sets.${setIndex}.${field}`);
  }

  function setInput(set: SetDraft, setIndex: number, field: 'targetWeight' | 'targetReps') {
    const fieldPath = `${path}.sets.${setIndex}.${field}`;
    const weight = field === 'targetWeight';
    return (
      <TextField id={fieldPath} name={fieldPath} required fullWidth size="small" value={set[field]} disabled={pending}
        error={Boolean(errors[fieldPath])} helperText={errors[fieldPath]}
        slotProps={{ htmlInput: { inputMode: weight ? 'decimal' : 'numeric', 'aria-label': `${exercise.name} set ${setIndex + 1} ${weight ? 'target kg' : 'target reps'}` } }}
        onChange={(event) => changeSet(setIndex, field, event.target.value)} />
    );
  }

  return (
    <Stack component="section" aria-labelledby={titleId} spacing={1.5} sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" useFlexGap flexWrap="wrap" spacing={1}>
        <Stack direction="row" alignItems="center" useFlexGap flexWrap="wrap" spacing={1} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography variant="h2" id={titleId}>{exercise.name}</Typography>
          <MuscleGroupTag name={exercise.muscleGroup.name} />
        </Stack>
        <Stack direction="row">
          <IconButton sx={touchTarget} aria-label={`Move ${exercise.name} up`} disabled={pending || index === 0} onClick={() => onMove(-1)}><ArrowUpward /></IconButton>
          <IconButton sx={touchTarget} aria-label={`Move ${exercise.name} down`} disabled={pending || index === count - 1} onClick={() => onMove(1)}><ArrowDownward /></IconButton>
          <IconButton sx={touchTarget} aria-label={`Remove ${exercise.name}`} color="error" disabled={pending} onClick={onRemove}><Close /></IconButton>
        </Stack>
      </Stack>
      {(exercise.deleted || exerciseError) && <Alert severity="error">{exerciseError || 'This exercise is not available. Remove it to save this routine.'}</Alert>}
      <TextField id={`${path}.restSeconds`} name={`${path}.restSeconds`} label="Rest (seconds)" required size="small" value={restSeconds} disabled={pending}
        error={Boolean(errors[`${path}.restSeconds`])} helperText={errors[`${path}.restSeconds`] || '0 turns the timer off'}
        slotProps={{ htmlInput: { inputMode: 'numeric' } }} sx={{ alignSelf: 'flex-start' }}
        onChange={(event) => onChange({ ...entry, restSeconds: event.target.value }, `${path}.restSeconds`)} />
      {errors[`${path}.sets`] && <Alert severity="error">{errors[`${path}.sets`]}</Alert>}
      <TableContainer sx={{ bgcolor: 'background.paper' }}>
        <Table size="small" aria-label={`Target sets for ${exercise.name}`} sx={{ tableLayout: 'fixed', '& td, & th': { px: { xs: 0.5, sm: 1.5 } } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: { xs: 34, sm: 64 } }}>Set</TableCell><TableCell>Target kg</TableCell><TableCell>Target reps</TableCell>
              <TableCell align="right" sx={{ width: { xs: 88, sm: 156 } }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sets.map((set, setIndex) => (
              <TableRow key={set.key} sx={{ verticalAlign: 'top' }}>
                <TableCell component="th" scope="row">{setIndex + 1}</TableCell>
                <TableCell>{setInput(set, setIndex, 'targetWeight')}</TableCell>
                <TableCell>{setInput(set, setIndex, 'targetReps')}</TableCell>
                <TableCell sx={{ px: { xs: '0 !important', sm: undefined } }}>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <IconButton sx={touchTarget} aria-label={`Move ${exercise.name} set ${setIndex + 1} up`} disabled={pending || setIndex === 0} onClick={() => onChange({ ...entry, sets: moveItem(sets, setIndex, -1) })}><ArrowUpward fontSize="small" /></IconButton>
                    <IconButton sx={touchTarget} aria-label={`Move ${exercise.name} set ${setIndex + 1} down`} disabled={pending || setIndex === sets.length - 1} onClick={() => onChange({ ...entry, sets: moveItem(sets, setIndex, 1) })}><ArrowDownward fontSize="small" /></IconButton>
                    <IconButton sx={touchTarget} aria-label={`Remove ${exercise.name} set ${setIndex + 1}`} color="error" disabled={pending || sets.length === 1} onClick={() => onChange({ ...entry, sets: sets.filter((_, position) => position !== setIndex) })}><Close fontSize="small" /></IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Button sx={{ alignSelf: 'flex-start' }} startIcon={<Add />} disabled={pending || sets.length >= routineLimit} onClick={() => {
        const previous = sets.at(-1);
        onChange({ ...entry, sets: [...sets, { targetWeight: previous?.targetWeight ?? '0', targetReps: previous?.targetReps ?? '', key: nextSetKey() }] });
      }}>Add set ({sets.length}/{routineLimit})</Button>
    </Stack>
  );
}
