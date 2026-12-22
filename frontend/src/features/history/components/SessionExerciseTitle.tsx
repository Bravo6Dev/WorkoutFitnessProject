import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { Session } from '../../../api/sessions';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { MuscleGroupTag } from '../../library';

export function SessionExerciseTitle({ exercise, headingId, action }: {
  exercise: Session['exercises'][number]['exercise'];
  headingId: string;
  action?: ReactNode;
}) {
  return (
    <Stack direction="row" alignItems="flex-start" gap={1.5}>
      <ExerciseTile exercise={exercise} size={56} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h2" id={headingId} sx={{ overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
        <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" columnGap={1} rowGap={0.5} sx={{ mt: 0.5 }}>
          <MuscleGroupTag name={exercise.muscleGroup.name} />
          {exercise.deleted && <Typography variant="body2" color="text.secondary">Deleted from library</Typography>}
        </Stack>
      </Box>
      {action}
    </Stack>
  );
}
