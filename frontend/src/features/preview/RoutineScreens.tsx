import { Box, Button, ButtonBase, Stack, TextField, Typography } from '@mui/material';
import { ChevronRight, Play, Plus, Trash2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { ExerciseTile } from '../../components/exercise/ExerciseTile';
import { PageHeader } from '../../components/PageHeader';
import { surface } from '../../theme';
import { plural } from '../../utils/formatNumber';
import { RoutineExerciseSummary } from '../routines/components/RoutineExerciseSummary';
import { routine, routines } from './content';

const list = { ...surface, m: 0, p: 0, listStyle: 'none', overflow: 'hidden', '& > li + li': { borderTop: 1, borderColor: 'divider' } } as const;

export function RoutineListScreen() {
  return (
    <Stack spacing={2.5}>
      <PageHeader title="Routines" action={<Button component={Link} to="/routines/new" variant="contained" startIcon={<Plus />}>Create routine</Button>} />
      <Box component="ul" aria-label="Your routines" sx={list}>
        {routines.map((item) => (
          <li key={item.id}>
            <ButtonBase component={Link} to={`/routines/${item.id}`} sx={{ width: 1, gap: 2, px: 2, py: 1.5, justifyContent: 'space-between', textAlign: 'left' }}>
              <Box component="span">
                <Typography component="span" variant="h3" sx={{ display: 'block' }}>{item.name}</Typography>
                <Typography component="span" variant="body2" color="text.secondary" sx={{ display: 'block' }}>{item.description}</Typography>
                <Typography component="span" variant="caption" color="text.secondary">{plural(item.exerciseCount, 'exercise')}, {plural(item.setCount, 'set')}</Typography>
              </Box>
              <ChevronRight aria-hidden />
            </ButtonBase>
          </li>
        ))}
      </Box>
    </Stack>
  );
}

export function RoutineDetailScreen() {
  return (
    <Stack spacing={2.5}>
      <BackLink to="/routines">Back to routines</BackLink>
      <PageHeader title={routine.name} description={routine.description ?? undefined} />
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
        <Button component={Link} to="/workout/active" variant="contained" startIcon={<Play />}>Start workout</Button>
        <Button component={Link} to="/routines/1/edit" variant="contained" color="inherit">Edit</Button>
        <Button color="inherit" startIcon={<Trash2 />}>Delete</Button>
      </Stack>
      <Box component="ol" aria-label="Exercises" sx={list}>
        {routine.exercises.map((item) => <RoutineExerciseSummary key={item.id} item={item} />)}
      </Box>
    </Stack>
  );
}

export function RoutineEditorScreen() {
  const editing = useParams().id !== undefined;
  return (
    <Stack spacing={2.5}>
      <PageHeader title={editing ? 'Edit routine' : 'Create routine'} />
      <TextField label="Routine name" required defaultValue={editing ? routine.name : ''} />
      <TextField label="Description (optional)" multiline minRows={2} defaultValue={editing ? routine.description : ''} />
      <Box component="ol" aria-label="Exercises" sx={list}>
        {routine.exercises.map(({ id, exercise, restSeconds, sets }) => (
          <Box component="li" key={id} sx={{ p: 2 }}>
            <Stack direction="row" gap={1.5}>
              <ExerciseTile exercise={exercise} size={56} />
              <Box>
                <Typography variant="h2">{exercise.name}</Typography>
                <Typography variant="body2" color="text.secondary">{exercise.muscleGroup.name}</Typography>
              </Box>
            </Stack>
            <TextField label="Rest (seconds)" size="small" defaultValue={restSeconds} sx={{ mt: 2, width: '9rem' }} />
            {sets.map((set) => (
              <Stack key={set.position} direction="row" alignItems="center" gap={1} sx={{ mt: 1.5 }}>
                <Typography color="text.secondary" sx={{ width: '2rem' }}>{set.position}</Typography>
                <TextField label="kg" size="small" defaultValue={set.targetWeight} />
                <TextField label="Reps" size="small" defaultValue={set.targetReps} />
              </Stack>
            ))}
            <Button color="inherit" startIcon={<Plus />} sx={{ mt: 1 }}>Add set</Button>
          </Box>
        ))}
      </Box>
      <Button variant="contained" color="inherit" startIcon={<Plus />}>Add exercises</Button>
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button color="inherit" component={Link} to={editing ? '/routines/1' : '/routines'}>Cancel</Button>
        <Button variant="contained">Save routine</Button>
      </Stack>
    </Stack>
  );
}
