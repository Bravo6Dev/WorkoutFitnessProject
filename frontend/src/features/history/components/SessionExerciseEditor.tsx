import { Alert, Box, Button, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, Ellipsis, Plus, Trash2 } from 'lucide-react';
import { ActionMenu } from '../../../components/ActionMenu';
import { EditorSetRow } from '../../../components/sets/EditorSetRow';
import { setColumns } from '../../../components/sets/setColumns';
import { maxEntries } from '../../../utils/sessionInput';
import type { SessionEditor } from '../hooks/useSessionEditor';
import type { SessionExerciseDraft } from '../utils/sessionDraft';
import { SessionExerciseTitle } from './SessionExerciseTitle';

export function SessionExerciseEditor({ exercise, index, editor }: {
  exercise: SessionExerciseDraft;
  index: number;
  editor: SessionEditor;
}) {
  const { fields, saving } = editor;
  const { id, name, sets } = exercise;
  const path = `exercises.${id}`;
  const exerciseError = fields[`${path}.exerciseId`] || fields[`${path}.sets`] || fields[path];
  const headingId = `edit-exercise-${id}`;

  return (
    <Box component="li" aria-labelledby={headingId} sx={{ px: { xs: 1.5, sm: 2 }, py: 2 }}>
      <SessionExerciseTitle exercise={exercise} headingId={headingId} action={(
        <Box sx={{ mr: -0.5 }}>
          <ActionMenu label={`Options for ${name}`} focusId={`exercise-menu-${id}`} disabled={saving} actions={[
            { label: 'Move up', icon: <ArrowUp />, disabled: index === 0, onClick: () => editor.moveExercise(index, -1) },
            { label: 'Move down', icon: <ArrowDown />, disabled: index === editor.draft.exercises.length - 1, onClick: () => editor.moveExercise(index, 1) },
            { label: 'Remove', icon: <Trash2 />, danger: true, onClick: () => editor.setRemoval(exercise) },
          ]}>
            <Ellipsis aria-hidden />
          </ActionMenu>
        </Box>
      )} />
      {exerciseError && <Alert severity="error" sx={{ mt: 1.5 }}>{exerciseError}</Alert>}
      <Box aria-hidden sx={{ ...setColumns, mt: 1.5, color: 'text.secondary', typography: 'caption', fontWeight: 600 }}>
        <span>Set</span><span>kg *</span><span>Reps *</span><span />
      </Box>
      <Box component="ol" aria-label={`Sets for ${name}`} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {sets.map((set, setIndex) => {
          const label = `${name} set ${setIndex + 1}`;
          const setPath = `${path}.sets.${set.id}`;
          const cell = (field: 'weight' | 'reps', unit: string) => ({
            value: set[field], error: fields[`${setPath}.${field}`], label: `${label} ${unit}`, focusId: `${setPath}.${field}`,
            onChange: (value: string) => editor.editSet(id, set.id, field, value),
          });
          return (
            <EditorSetRow key={set.id} label={label} focusKey={`${id}-${set.id}`} errorId={`${setPath}.error`} index={setIndex} count={sets.length} disabled={saving}
              weight={cell('weight', 'weight in kg')} reps={cell('reps', 'reps')}
              onMove={(direction) => editor.moveSet(exercise, setIndex, direction)}
              onRemove={() => editor.removeSet(exercise, setIndex)} />
          );
        })}
      </Box>
      <Button color="inherit" fullWidth startIcon={<Plus />} aria-label={`Add set to ${name}`} data-focus={`add-set-${id}`}
        disabled={saving || sets.length >= maxEntries} onClick={() => editor.addSet(id)}
        sx={{ mt: 0.5, color: 'text.secondary', '&:hover': { color: 'text.primary', bgcolor: 'background.raised' } }}>Add set</Button>
      {sets.length >= maxEntries && (
        <Typography variant="caption" component="p" color="text.secondary" textAlign="center">50-set limit reached</Typography>
      )}
    </Box>
  );
}
