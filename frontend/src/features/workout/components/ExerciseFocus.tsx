import { useEffect, useMemo, useRef } from 'react';
import { Alert, Box, Button, Chip, IconButton, Stack, Typography, useMediaQuery } from '@mui/material';
import { ChevronLeft, ChevronRight, Info, Plus } from 'lucide-react';
import type { FieldErrors } from '../../../api/client';
import { ExerciseArt } from '../../../components/exercise/ExerciseArt';
import { paneQuery, shortPhoneQuery } from '../../../theme';
import { maxEntries } from '../../../utils/sessionInput';
import { focusKey, type WorkoutActions } from '../useWorkoutActions';
import type { WorkingExercise } from '../workoutDraft';
import { ExerciseOptions } from './ExerciseOptions';
import { SetHead, SetRow } from './SetRow';

const swipeDistance = 50;
const bigTarget = { width: 44, height: 44, '& .lucide': { width: 24, height: 24 } };

/** The one exercise on screen: its artwork, its name and its sets. */
export function ExerciseFocus({ exercise, fields, disabled, phone, previousId, nextId, actions, onDetails, onRemove }: {
  exercise: WorkingExercise;
  fields: FieldErrors;
  disabled: boolean;
  phone: boolean;
  previousId?: number;
  nextId?: number;
  actions: WorkoutActions;
  onDetails: () => void;
  onRemove: () => void;
}) {
  const from = useRef<number | null>(null);
  const { id, name, isSystem, muscleGroup, sets } = exercise;
  const look = useMemo(() => ({ name, isSystem, muscleGroup }), [name, isSystem, muscleGroup]);
  const current = sets.findIndex((set) => !set.done);
  const others = sets.some((_, index) => index !== current);
  const path = `exercises.${id}`;
  const error = fields[`${path}.exerciseId`] || fields[`${path}.sets`] || fields[path];
  const go = (target?: number) => { if (target !== undefined) actions.select(target); };

  const short = useMediaQuery(shortPhoneQuery.replace('@media ', ''), { noSsr: true });
  const currentRow = useRef<HTMLDivElement>(null);
  const currentSetId = sets[current]?.id;
  useEffect(() => {
    if (!short) return;
    const show = () => currentRow.current?.scrollIntoView({ block: 'nearest' });
    // Next frame, because a newly chosen exercise is first scrolled to its top.
    const frame = requestAnimationFrame(show);
    // The dock below is measured a little after mounting, which moves the bottom of the visible area.
    const measured = new MutationObserver(show);
    measured.observe(document.documentElement, { attributeFilter: ['style'] });
    const settled = window.setTimeout(() => measured.disconnect(), 500);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settled);
      measured.disconnect();
    };
  }, [short, currentSetId]);

  const art = (
    <Box sx={{ position: 'relative', touchAction: 'pan-y' }}
      onPointerDown={(event) => { if (event.pointerType !== 'mouse') from.current = event.clientX; }}
      onPointerCancel={() => { from.current = null; }}
      onPointerUp={(event) => {
        if (from.current === null) return;
        const distance = event.clientX - from.current;
        from.current = null;
        if (distance > swipeDistance) go(previousId);
        if (distance < -swipeDistance) go(nextId);
      }}>
      <ExerciseArt key={id} exercise={look} height={phone ? 176 : 'min(52vh, 460px)'} controls={!phone} background={phone ? 'background.default' : 'background.paper'} />
      {phone && (
        <>
          <IconButton aria-label="Previous exercise" disabled={previousId === undefined} onClick={() => go(previousId)} sx={{ ...bigTarget, color: 'text.secondary', position: 'absolute', left: 0, top: 66 }}><ChevronLeft /></IconButton>
          <IconButton aria-label="Next exercise" disabled={nextId === undefined} onClick={() => go(nextId)} sx={{ ...bigTarget, color: 'text.secondary', position: 'absolute', right: 0, top: 66 }}><ChevronRight /></IconButton>
        </>
      )}
    </Box>
  );

  const options = (
    <ExerciseOptions name={name} restSeconds={exercise.restSeconds} disabled={disabled}
      onRest={(value) => actions.setRest(id, value)} onDetails={onDetails} onRemove={onRemove} />
  );
  const title = (
    <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}
      sx={short ? { position: 'sticky', top: 0, zIndex: 2, py: 0.5, bgcolor: 'background.default' } : { my: 1.5 }}>
      <Box sx={{ minWidth: 0, flex: '1 1 7rem' }}>
        <Typography component="h2" tabIndex={-1} data-focus={focusKey.title}
          sx={{ fontSize: { xs: '1.5rem', md: '2rem' }, fontWeight: 750, letterSpacing: '-0.03em', lineHeight: 1.1, overflowWrap: 'anywhere' }}>{name}</Typography>
        {!phone && (
          <Stack direction="row" alignItems="center" gap={1} sx={{ mt: 0.5 }}>
            <Chip size="small" label={muscleGroup.name} />
            {options}
          </Stack>
        )}
      </Box>
      {phone && (
        <Stack direction="row" alignItems="center" sx={{ ml: 'auto' }}>
          <IconButton aria-label={`${name} details`} onClick={onDetails} sx={{ width: 44, height: 44, color: 'text.secondary', '& .lucide': { width: 22, height: 22 } }}><Info /></IconButton>
          {options}
        </Stack>
      )}
    </Stack>
  );

  const list = (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.5 }}>
      {error && <Alert severity="error" tabIndex={-1} data-focus={focusKey.invalid}>{error}</Alert>}
      {current > 0 && <SetHead />}
      {sets.map((set, index) => (
        <Box key={set.id} ref={index === current ? currentRow : undefined}>
          {index === current && index > 0 && <Box sx={{ height: 4 }} />}
          <SetRow exerciseId={id} exerciseName={name} set={set} index={index} hero={index === current} disabled={disabled} actions={actions}
            weightError={fields[`${path}.sets.${set.id}.weight`]} repsError={fields[`${path}.sets.${set.id}.reps`]} />
          {index === 0 && current === 0 && others && <Box sx={{ mt: 1 }}><SetHead /></Box>}
        </Box>
      ))}
      {!sets.length && <Typography variant="body2" color="text.secondary" textAlign="center">Add a set to record your performance.</Typography>}
      <Button color="inherit" fullWidth startIcon={<Plus />} data-focus={focusKey.addSet} disabled={disabled || sets.length >= maxEntries} onClick={() => actions.addSet(id)}
        sx={{ color: 'text.secondary', mt: 0.5, '&:hover': { color: 'text.primary', bgcolor: 'background.raised' } }}>Add set</Button>
      {sets.length >= maxEntries && <Typography variant="caption" color="text.secondary" textAlign="center">{maxEntries}-set limit reached</Typography>}
    </Box>
  );

  if (phone) return <Box sx={{ px: 2, pb: 2, width: 1, minWidth: 0 }}>{!short && art}{title}{list}</Box>;
  return (
    <Box sx={{ flex: 1, minWidth: 0, px: 3, pb: 3, display: 'grid', gridTemplateColumns: { md: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) minmax(400px, 480px)' }, gap: 4, alignItems: 'start', alignContent: 'start', [paneQuery]: { overflowY: 'auto' } }}>
      <Box>{title}{art}</Box>
      <Box sx={{ pt: { lg: 1.5 } }}>{list}</Box>
    </Box>
  );
}
