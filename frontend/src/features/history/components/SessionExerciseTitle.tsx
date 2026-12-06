import { Stack, Typography } from '@mui/material';
import type { Session } from '../../../api/sessions';
import { MuscleGroupTag } from '../../library';

export function SessionExerciseTitle({ exercise, headingId }: {
  exercise: Pick<Session['exercises'][number]['exercise'], 'name' | 'muscleGroup' | 'deleted'>;
  headingId: string;
}) {
  return (
    <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" gap={1}>
      <Typography variant="h2" id={headingId} sx={{ overflowWrap: 'anywhere', minWidth: 0 }}>{exercise.name}</Typography>
      <MuscleGroupTag name={exercise.muscleGroup.name} />
      {exercise.deleted && <Typography variant="body2" color="text.secondary">Deleted from library</Typography>}
    </Stack>
  );
}
