import { Box, ButtonBase, Skeleton, Typography } from '@mui/material';
import type { Exercise } from '../../../api/exercises';
import { ExerciseArt } from '../../../components/exercise/ExerciseArt';

const grid = {
  m: 0, p: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))',
  columnGap: { xs: 1.5, md: 2.5 }, rowGap: { xs: 2, md: 3 }, alignItems: 'start',
} as const;
const artHeight = { xs: 148, md: 188 };

export function ExerciseGallery({ items, onOpen }: { items: Exercise[]; onOpen: (exercise: Exercise) => void }) {
  return (
    <Box component="ul" aria-label="Exercises" sx={grid}>
      {items.map((exercise) => (
        <Box component="li" key={exercise.id} sx={{ minWidth: 0 }}>
          <ButtonBase aria-haspopup="dialog" onClick={() => onOpen(exercise)}
            sx={{ display: 'block', width: 1, textAlign: 'left', borderRadius: '16px', '& .art > div': { transition: 'background-color 160ms' }, '&:hover .art > div': { bgcolor: 'background.raised' } }}>
            <Box className="art" aria-hidden sx={{ height: artHeight}}>
              <ExerciseArt exercise={exercise} height="100%" single background="background.paper" />
            </Box>
            <Typography component="span" variant="body2" sx={{ display: 'block', mt: 1, fontWeight: 650, overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
            <Typography component="span" variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {exercise.muscleGroup.name}{exercise.isOwn && ' · Personal'}
            </Typography>
          </ButtonBase>
        </Box>
      ))}
    </Box>
  );
}

export function GallerySkeleton() {
  return (
    <Box sx={grid} role="status" aria-label="Loading exercises" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <Box key={index}>
          <Skeleton variant="rectangular" sx={{ height: artHeight }} />
          <Skeleton width="80%" sx={{ mt: 0.5 }} />
          <Skeleton width="40%" />
        </Box>
      ))}
    </Box>
  );
}
