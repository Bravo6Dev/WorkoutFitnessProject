import { memo } from 'react';
import { Box } from '@mui/material';
import { illustrationOf, initials, type ExerciseLook } from './exerciseLook';
import { useFigureData } from './figureStore';
import { MuscleFigure } from './MuscleFigure';

/** Small decorative picture of an exercise. The name is always written beside it. */
export const ExerciseTile = memo(function ExerciseTile({ exercise, size = 48 }: { exercise: ExerciseLook; size?: number }) {
  const art = illustrationOf(exercise);
  const group = exercise.muscleGroup?.name;
  const { data, failed } = useFigureData(!art);
  return (
    <Box aria-hidden sx={{ width: size, height: size, flexShrink: 0, borderRadius: 1, bgcolor: 'background.raised', overflow: 'hidden', display: 'grid', placeItems: 'center', color: 'text.secondary', fontWeight: 700 }}>
      {art ? <img src={`/illustrations/${art}-thumb.svg`} alt="" loading="lazy" decoding="async" width={size - 6} height={size - 6} />
        : data && group && data.figures[group] ? <MuscleFigure data={data} group={group} crop />
          : data || failed || !group ? initials(exercise.name) : null}
    </Box>
  );
});
