import { Box, Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import { useId, useState } from 'react';
import type { Exercise } from '../../../api/exercises';
import { useExerciseSearch } from '../hooks/useExerciseSearch';
import { ExerciseResults } from './ExerciseResults';
import { MuscleGroupTag } from './MuscleGroupTag';

interface Props {
  selectedIds: readonly number[];
  excludedIds?: readonly number[];
  onToggle: (exercise: Exercise) => void;
}

export function ExercisePicker({ selectedIds, excludedIds = [], onToggle }: Props) {
  const id = useId();
  const [search, setSearch] = useState('');
  const state = useExerciseSearch(search);
  const available = state.results && 'items' in state.results
    ? state.results.items.filter((exercise) => !excludedIds.includes(exercise.id))
    : [];

  return (
    <Stack spacing={2}>
      <TextField id={id} label="Search exercises" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      <ExerciseResults {...state} emptyMessage={search.trim() ? 'No available exercises match. Try a different search.' : 'There are no exercises available to select.'}>
        {available.length > 0 ? (
          <Box component="ul" aria-label="Available exercises" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {available.map((exercise) => (
              <Box component="li" key={exercise.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, borderBottom: 1, borderColor: 'divider' }}>
                <FormControlLabel
                  sx={{ ml: 0, mr: 0, minHeight: 44, overflowWrap: 'anywhere' }}
                  control={<Checkbox checked={selectedIds.includes(exercise.id)} onChange={() => onToggle(exercise)} />}
                  label={exercise.name}
                />
                <MuscleGroupTag name={exercise.muscleGroup.name} />
              </Box>
            ))}
          </Box>
        ) : null}
      </ExerciseResults>
    </Stack>
  );
}
