import { memo, useState } from 'react';
import { Box, ButtonBase } from '@mui/material';
import { touchTarget } from '../../theme';
import { illustrationOf, initials, type ExerciseLook } from './exerciseLook';
import { useFigureData } from './figureStore';
import { MuscleFigure } from './MuscleFigure';

const frames = [
  { file: 'relaxation', label: 'Start', alt: 'start' },
  { file: 'tension', label: 'Finish', alt: 'finish' },
] as const;
const sides = ['front', 'back'] as const;

/** Large artwork. Drawings switch between start and finish positions; figures show front and back. */
export const ExerciseArt = memo(function ExerciseArt({ exercise, height, controls = false, single, background = 'background.raised' }: {
  exercise: ExerciseLook;
  height: number | string;
  controls?: boolean;
  /** Show one cropped figure instead of front and back. */
  single?: boolean;
  background?: string;
}) {
  const [frame, setFrame] = useState<(typeof frames)[number]['file']>('relaxation');
  const art = illustrationOf(exercise);
  const group = exercise.muscleGroup?.name;
  const { data, failed } = useFigureData(!art);
  const figure = data && group && data.figures[group];
  return (
    <Box sx={{ position: 'relative', height, borderRadius: '16px', bgcolor: background, overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 3, p: 2 }}>
      {art ? frames.filter(({ file }) => controls || file === frame).map(({ file, alt }) => (
        <Box component="img" key={file} src={`/illustrations/${art}-${file}.svg`} alt={file === frame ? `${exercise.name}, ${alt} position` : ''}
          loading="lazy" decoding="async"
          sx={{ position: 'absolute', inset: 12, width: 'calc(100% - 24px)', height: 'calc(100% - 24px)', objectFit: 'contain', opacity: file === frame ? 1 : 0, transition: 'opacity 200ms' }} />
      )) : figure ? (single
        ? <Box sx={{ position: 'absolute', inset: 0 }}><MuscleFigure data={data} group={group} crop /></Box>
        : sides.map((view) => <Box key={view} sx={{ height: '100%', aspectRatio: '644 / 1456' }}><MuscleFigure data={data} group={group} view={view} /></Box>))
        : (data || failed || !group) && <Box aria-hidden sx={{ color: 'text.secondary', typography: 'h1' }}>{initials(exercise.name)}</Box>}
      {art && controls && (
        <Box role="group" aria-label="Position shown" sx={{ position: 'absolute', bottom: 8, left: 8, display: 'flex', bgcolor: 'background.paper', borderRadius: 1 }}>
          {frames.map(({ file, label }) => (
            <ButtonBase key={file} aria-pressed={file === frame} aria-label={`${label} position`} onClick={() => setFrame(file)}
              sx={{ px: 1.5, minHeight: touchTarget, borderRadius: 1, typography: 'caption', fontWeight: 650, color: file === frame ? 'text.primary' : 'text.secondary', bgcolor: file === frame ? 'divider' : 'transparent' }}>
              {label}
            </ButtonBase>
          ))}
        </Box>
      )}
    </Box>
  );
});
