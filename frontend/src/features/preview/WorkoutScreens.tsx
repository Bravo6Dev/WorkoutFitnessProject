import { Box, Button, ButtonBase, Chip, Stack, TextField, Typography } from '@mui/material';
import { Check, Play, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExerciseArt } from '../../components/exercise/ExerciseArt';
import { ExerciseTile } from '../../components/exercise/ExerciseTile';
import { PageHeader } from '../../components/PageHeader';
import { Dock } from '../../components/shell/Dock';
import { surface } from '../../theme';
import { formatDate } from '../../utils/dates';
import { formatKg, plural } from '../../utils/formatNumber';
import { benchPress, routine, routines, sessions } from './content';

export function WorkoutHomeScreen() {
  return (
    <Stack spacing={2.5}>
      <PageHeader title="Workout" />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '300px minmax(0, 1fr)' }, gap: 3, alignItems: 'start' }}>
        <Box sx={{ ...surface, p: { xs: 2, md: 4 }, order: { md: 1 } }}>
          <Typography component="h2" sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 750, letterSpacing: '-0.035em', lineHeight: 1.05 }}>{routine.name}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>4 exercises, 12 sets</Typography>
          <Button component={Link} to="/workout/active" variant="contained" startIcon={<Play />} sx={{ minHeight: 56, px: 4 }}>Start {routine.name}</Button>
          <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))', gap: 3 }}>
            {routine.exercises.map(({ id, exercise, sets }) => (
              <Box key={id}>
                <ExerciseArt exercise={exercise} height={200} single />
                <Typography fontWeight={650} sx={{ mt: 1.25 }}>{exercise.name}</Typography>
                <Typography variant="body2" color="text.secondary">{sets.length} × {sets[0].targetReps}, {formatKg(sets[0].targetWeight)}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
        <Stack spacing={3}>
          <Box>
            {routines.map((item, index) => (
              <Box key={item.id} sx={{ px: 1.5, py: 1.25, borderRadius: 1, bgcolor: index === 0 ? 'background.raised' : 'transparent' }}>
                <Typography fontWeight={650}>{item.name}</Typography>
                <Typography variant="body2" color="text.secondary">{plural(item.exerciseCount, 'exercise')}</Typography>
              </Box>
            ))}
          </Box>
          <Button component={Link} to="/workout/active" variant="outlined" startIcon={<Plus />}>Start empty workout</Button>
          <Box>
            <Typography variant="h3" component="h2" sx={{ mb: 0.5 }}>Recent workouts</Typography>
            {sessions.slice(0, 3).map((item) => (
              <ButtonBase key={item.id} component={Link} to={`/history/${item.id}`} sx={{ width: 1, minHeight: 44, gap: 2, justifyContent: 'space-between', borderRadius: 1 }}>
                <Typography variant="body2" fontWeight={600}>{item.name}</Typography>
                <Typography variant="body2" color="text.secondary">{formatDate(item.sessionDate)}</Typography>
              </ButtonBase>
            ))}
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
}

const columns = { display: 'grid', gridTemplateColumns: '2rem minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) 48px', gap: 1, alignItems: 'center', textAlign: 'center' } as const;

export function ActiveWorkoutScreen() {
  return (
    <Stack spacing={2.5}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Box>
          <Typography variant="h3" component="h1">{routine.name}</Typography>
          <Typography variant="caption" component="p" color="text.secondary">18:24, 2 of 12 sets</Typography>
        </Box>
        <Button component={Link} to="/history/1" variant="outlined">Finish</Button>
      </Stack>
      <Stack direction="row" gap={1} sx={{ overflowX: 'auto' }}>
        {routine.exercises.map(({ id, exercise }, index) => (
          <Box key={id} sx={{ p: 0.5, borderRadius: 1, border: 2, borderColor: index === 0 ? 'primary.main' : 'transparent' }}><ExerciseTile exercise={exercise} size={56} /></Box>
        ))}
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 3, alignItems: 'start' }}>
        <Box>
          <ExerciseArt exercise={benchPress} height={260} background="background.paper" />
          <Typography component="h2" sx={{ mt: 1.5, fontSize: '1.5rem', fontWeight: 750 }}>{benchPress.name}</Typography>
          <Chip size="small" label={benchPress.muscleGroup.name} />
        </Box>
        <Stack spacing={1}>
          <Box sx={{ ...columns, color: 'text.secondary', typography: 'caption', fontWeight: 600 }}>
            <span>Set</span><span>Target</span><span>kg</span><span>Reps</span><span>Done</span>
          </Box>
          {[1, 2, 3].map((set) => (
            <Box key={set} sx={{ ...columns, py: 0.5 }}>
              <Typography fontWeight={700}>{set}</Typography>
              <Typography variant="body2" color="text.secondary">60 × 8</Typography>
              <TextField size="small" defaultValue="60" slotProps={{ htmlInput: { 'aria-label': `Set ${set} weight in kg`, inputMode: 'decimal' } }} />
              <TextField size="small" defaultValue="8" slotProps={{ htmlInput: { 'aria-label': `Set ${set} reps`, inputMode: 'numeric' } }} />
              <Box sx={{ height: 44, borderRadius: 1, display: 'grid', placeItems: 'center', bgcolor: set < 3 ? 'primary.main' : 'background.raised', color: set < 3 ? 'primary.contrastText' : 'text.secondary' }}><Check /></Box>
            </Box>
          ))}
          <Button color="inherit" startIcon={<Plus />}>Add set</Button>
        </Stack>
      </Box>
      <Dock>
        <Box sx={{ bgcolor: 'background.default', px: 2, py: 1, maxWidth: 720, mx: 'auto' }}>
          <Button variant="contained" fullWidth startIcon={<Check />} sx={{ minHeight: 56 }}>Complete set 3</Button>
        </Box>
      </Dock>
    </Stack>
  );
}
