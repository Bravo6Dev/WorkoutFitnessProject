import { Box, ButtonBase, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { Check, Search } from 'lucide-react';
import { useState } from 'react';
import type { Exercise } from '../../../api/exercises';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { useExerciseSearch } from '../hooks/useExerciseSearch';
import { ExerciseResults } from './ExerciseResults';

interface Props {
  selectedIds: readonly number[];
  excludedIds?: readonly number[];
  onToggle: (exercise: Exercise) => void;
}

export function ExercisePicker({ selectedIds, excludedIds = [], onToggle }: Props) {
  const [search, setSearch] = useState('');
  const state = useExerciseSearch(search);
  // A choice list never offers results for an earlier search.
  const results = state.stale ? null : state.results;
  const available = results && 'items' in results
    ? results.items.filter((exercise) => !excludedIds.includes(exercise.id))
    : [];

  return (
    <Stack spacing={1}>
      <TextField type="search" placeholder="Search exercises" sx={{ position: 'sticky', top: 0, zIndex: 1, bgcolor: 'background.paper' }} value={search} onChange={(event) => setSearch(event.target.value)}
        slotProps={{
          htmlInput: { 'aria-label': 'Search exercises' },
          input: { startAdornment: <InputAdornment position="start"><Search aria-hidden /></InputAdornment> },
        }} />
      <ExerciseResults results={results} refresh={state.refresh} emptyMessage={search.trim() ? 'No available exercises match. Try a different search.' : 'There are no exercises available to select.'}>
        {available.length > 0 ? (
          <Box component="ul" aria-label="Available exercises" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {available.map((exercise) => {
              const selected = selectedIds.includes(exercise.id);
              return (
                <li key={exercise.id}>
                  <ButtonBase role="checkbox" aria-checked={selected} aria-label={`${exercise.name}, ${exercise.muscleGroup.name}`} onClick={() => onToggle(exercise)}
                    sx={{ width: 1, minHeight: 56, gap: 1.5, px: 0.5, py: 0.5, textAlign: 'left', justifyContent: 'flex-start', borderRadius: 1, '&:hover': { bgcolor: 'background.raised' } }}>
                    <ExerciseTile exercise={exercise} size={40} />
                    <Box component="span" sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                      <Typography component="span" sx={{ display: 'block', fontWeight: 600 }}>{exercise.name}</Typography>
                      <Typography component="span" variant="caption" color="text.secondary">{exercise.muscleGroup.name}</Typography>
                    </Box>
                    <Box component="span" aria-hidden sx={{ width: 24, height: 24, flexShrink: 0, borderRadius: '8px', border: 2, borderColor: selected ? 'primary.main' : 'control', bgcolor: selected ? 'primary.main' : 'transparent', color: 'primary.contrastText', display: 'grid', placeItems: 'center', '& .lucide': { width: 16, height: 16, strokeWidth: 3 } }}>
                      {selected && <Check />}
                    </Box>
                  </ButtonBase>
                </li>
              );
            })}
          </Box>
        ) : null}
      </ExerciseResults>
    </Stack>
  );
}
