import { Alert, Box, Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Ellipsis, Plus, Trash2 } from 'lucide-react';
import type { FieldErrors } from '../../../api/client';
import { ActionMenu } from '../../../components/ActionMenu';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { EditorSetRow } from '../../../components/sets/EditorSetRow';
import { setColumns } from '../../../components/sets/setColumns';
import { routineLimit, type ExerciseDraft } from '../routineDraft';

export interface EditorActions {
  editRest: (exerciseId: number, value: string) => void;
  editSet: (exerciseId: number, setKey: number, field: 'targetWeight' | 'targetReps', value: string) => void;
  addSet: (exerciseId: number) => void;
  moveSet: (exerciseId: number, setKey: number, direction: -1 | 1) => void;
  removeSet: (exerciseId: number, setKey: number) => void;
  moveExercise: (exerciseId: number, direction: -1 | 1) => void;
  removeExercise: (exerciseId: number) => void;
}

export function RoutineExerciseEditor({ entry, index, count, pending, errors, actions }: {
  entry: ExerciseDraft;
  index: number;
  count: number;
  pending: boolean;
  errors: FieldErrors;
  actions: EditorActions;
}) {
  const { exercise, restSeconds, sets } = entry;
  const { id, name } = exercise;
  const path = `exercises.${id}`;
  const titleId = `routine-editor-exercise-${id}`;
  const exerciseError = errors[`${path}.exerciseId`] || errors[path];
  const restPath = `${path}.restSeconds`;
  const restError = errors[restPath];

  return (
    <Box component="li" aria-labelledby={titleId} sx={{ px: { xs: 1.5, sm: 2 }, py: 2 }}>
      <Stack direction="row" alignItems="flex-start" gap={1.5}>
        <ExerciseTile exercise={exercise} size={56} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h2" id={titleId} sx={{ overflowWrap: 'anywhere' }}>{name}</Typography>
          <Typography variant="body2" color="text.secondary">{exercise.muscleGroup.name}</Typography>
        </Box>
        <Box sx={{ mr: -0.5 }}>
          <ActionMenu label={`Options for ${name}`} focusId={`exercise-menu-${id}`} disabled={pending} actions={[
            { label: 'Move up', icon: <ArrowUp />, disabled: index === 0, onClick: () => actions.moveExercise(id, -1) },
            { label: 'Move down', icon: <ArrowDown />, disabled: index === count - 1, onClick: () => actions.moveExercise(id, 1) },
            { label: 'Remove', icon: <Trash2 />, danger: true, onClick: () => actions.removeExercise(id) },
          ]}>
            <Ellipsis aria-hidden />
          </ActionMenu>
        </Box>
      </Stack>
      <Stack direction="row" alignItems="center" flexWrap="wrap" columnGap={1.5} sx={{ mt: 1.5, '& .rest-hint': { visibility: restSeconds === '0' ? 'visible' : 'hidden' }, '&:focus-within .rest-hint': { visibility: 'visible' } }}>
        <TextField id={restPath} name={restPath} required size="small" value={restSeconds} disabled={pending} error={Boolean(restError)}
          slotProps={{
            htmlInput: { inputMode: 'numeric', autoComplete: 'off', 'aria-label': `${name} rest in seconds, 0 turns the timer off`, 'aria-describedby': restError ? `${restPath}.error` : undefined },
            input: {
              startAdornment: <InputAdornment position="start">Rest</InputAdornment>,
              endAdornment: <InputAdornment position="end">s</InputAdornment>,
              sx: { minHeight: 44 },
            },
          }}
          sx={{ width: '8.5rem' }} onChange={(event) => actions.editRest(id, event.target.value)} />
        <Typography className="rest-hint" variant="caption" color="text.secondary">{restSeconds === '0' ? 'Rest timer off' : '0 turns it off'}</Typography>
      </Stack>
      {restError && <Typography id={`${restPath}.error`} role="alert" variant="caption" component="p" color="error.main" sx={{ mt: 0.5 }}>{restError}</Typography>}
      {(exercise.deleted || exerciseError) && <Alert severity="error" sx={{ mt: 1.5 }}>{exerciseError || 'This exercise is not available. Remove it to save this routine.'}</Alert>}
      {errors[`${path}.sets`] && <Alert severity="error" sx={{ mt: 1.5 }}>{errors[`${path}.sets`]}</Alert>}
      <Box aria-hidden sx={{ ...setColumns, mt: 1.5, color: 'text.secondary', typography: 'caption', fontWeight: 600 }}>
        <span>Set</span><span>kg</span><span>Reps</span><span />
      </Box>
      <Box component="ol" aria-label={`Target sets for ${name}`} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {sets.map((set, setIndex) => {
          const label = `${name} set ${setIndex + 1}`;
          const setPath = `${path}.sets.${set.key}`;
          const cell = (field: 'targetWeight' | 'targetReps', unit: string) => ({
            value: set[field], error: errors[`${setPath}.${field}`], label: `${label} ${unit}`, focusId: `${setPath}.${field}`,
            onChange: (value: string) => actions.editSet(id, set.key, field, value),
          });
          return (
            <EditorSetRow key={set.key} label={label} focusKey={`${id}-${set.key}`} errorId={`${setPath}.error`} index={setIndex} count={sets.length} disabled={pending}
              weight={cell('targetWeight', 'target kg')} reps={cell('targetReps', 'target reps')}
              onMove={(direction) => actions.moveSet(id, set.key, direction)}
              onRemove={() => actions.removeSet(id, set.key)} />
          );
        })}
      </Box>
      <Button color="inherit" fullWidth startIcon={<Plus />} aria-label={`Add set to ${name}`} data-focus={`add-set-${id}`}
        disabled={pending || sets.length >= routineLimit} onClick={() => actions.addSet(id)}
        sx={{ mt: 0.5, color: 'text.secondary', '&:hover': { color: 'text.primary', bgcolor: 'background.raised' } }}>Add set</Button>
      {sets.length >= routineLimit - 5 && (
        <Typography variant="caption" component="p" color="text.secondary" textAlign="center">
          {sets.length >= routineLimit ? `${routineLimit}-set limit reached` : `${sets.length} of ${routineLimit} sets`}
        </Typography>
      )}
    </Box>
  );
}
