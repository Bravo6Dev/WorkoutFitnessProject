import { memo, useEffect, useMemo, useRef } from 'react';
import { Box, Button, ButtonBase, Typography } from '@mui/material';
import { Check, CircleAlert, Plus } from 'lucide-react';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { paneQuery } from '../../../theme';
import type { WorkingExercise } from '../workoutDraft';

/** One segment per set. */
function Segments({ sets }: { sets: WorkingExercise['sets'] }) {
  return (
    <Box component="span" aria-hidden sx={{ display: 'flex', gap: '3px' }}>
      {sets.map((set) => <Box component="span" key={set.id} sx={{ flex: 1, height: 4, borderRadius: 99, bgcolor: set.done ? 'primary.main' : 'divider', transition: 'background-color 200ms' }} />)}
    </Box>
  );
}

const Still = memo(function Still({ exercise, active, invalid, phone, onSelect }: {
  exercise: WorkingExercise;
  active: boolean;
  invalid: boolean;
  phone: boolean;
  onSelect: (id: number) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const { name, isSystem, muscleGroup } = exercise;
  const look = useMemo(() => ({ name, isSystem, muscleGroup }), [name, isSystem, muscleGroup]);
  const done = exercise.sets.length > 0 && exercise.sets.every((set) => set.done);
  const label = `${name}, ${exercise.sets.filter((set) => set.done).length} of ${exercise.sets.length} sets done${invalid ? ', has errors' : ''}`;

  // Scrolls only the strip or list; scrollIntoView would move the page as well.
  useEffect(() => {
    const item = ref.current;
    const list = item?.parentElement;
    if (!active || !item || !list) return;
    if (phone) list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2 });
    else if (item.offsetTop < list.scrollTop || item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTo({ top: item.offsetTop - 16 });
  }, [active, phone]);

  const picture = (
    <Box component="span" sx={{ position: 'relative', display: 'block' }}>
      <ExerciseTile exercise={look} size={phone ? 52 : 48} />
      {(done || invalid) && (
        <Box component="span" sx={{ position: 'absolute', right: -3, top: -3, width: 20, height: 20, borderRadius: 99, bgcolor: invalid ? 'error.main' : 'primary.main', color: invalid ? 'error.contrastText' : 'primary.contrastText', display: 'grid', placeItems: 'center', border: 2, borderColor: 'background.default', boxSizing: 'content-box', '& .lucide': { width: 14, height: 14, strokeWidth: 3 } }}>
          {invalid ? <CircleAlert aria-hidden /> : <Check aria-hidden />}
        </Box>
      )}
    </Box>
  );
  const shared = { ref, 'aria-label': label, 'aria-current': active ? 'true' as const : undefined, onClick: () => onSelect(exercise.id) };

  if (phone) {
    return (
      <ButtonBase {...shared} sx={{ display: 'block', flexShrink: 0, pt: 0.5, borderRadius: 1, opacity: active ? 1 : 0.72, transition: 'opacity 160ms' }}>
        <Box component="span" sx={{ display: 'block', borderRadius: '14px', outline: active ? '2px solid' : 'none', outlineColor: 'text.primary' }}>{picture}</Box>
        <Box component="span" sx={{ display: 'block', mt: 0.75 }}><Segments sets={exercise.sets} /></Box>
      </ButtonBase>
    );
  }
  return (
    <ButtonBase {...shared} sx={{ flexShrink: 0, gap: 1.5, p: 1, textAlign: 'left', justifyContent: 'flex-start', borderRadius: '16px', bgcolor: active ? 'background.raised' : 'transparent', '&:hover': { bgcolor: active ? 'background.raised' : 'background.paper' } }}>
      {picture}
      <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="span" variant="body2" sx={{ display: 'block', fontWeight: 600, mb: 0.75, overflowWrap: 'anywhere' }}>{name}</Typography>
        <Segments sets={exercise.sets} />
      </Box>
    </ButtonBase>
  );
});

export function ExerciseStrip({ exercises, activeId, invalidIds, phone, addDisabled, onSelect, onAdd }: {
  exercises: WorkingExercise[];
  activeId?: number;
  invalidIds: Set<number>;
  phone: boolean;
  addDisabled: boolean;
  onSelect: (id: number) => void;
  onAdd: () => void;
}) {
  return (
    <Box component="nav" aria-label="Exercises in this workout" sx={{ flexShrink: 0, ...(phone ? {} : { width: 288, display: 'flex', flexDirection: 'column', minHeight: 0 }) }}>
      <Box sx={{
        position: 'relative', scrollBehavior: 'smooth',
        ...(phone
          ? { display: 'flex', gap: 1, px: 2, pt: 0.25, pb: 1.5, overflowX: 'auto', scrollbarWidth: 'none' }
          : { display: 'flex', flexDirection: 'column', gap: 0.5, p: 2, pt: 0.25, [paneQuery]: { overflowY: 'auto' } }),
      }}>
        {exercises.map((exercise) => <Still key={exercise.id} exercise={exercise} active={exercise.id === activeId} invalid={invalidIds.has(exercise.id)} phone={phone} onSelect={onSelect} />)}
        {phone ? (
          <ButtonBase aria-label="Add exercises" disabled={addDisabled} onClick={onAdd}
            sx={{ width: 52, height: 52, mt: 0.5, flexShrink: 0, borderRadius: 1, border: '1.5px dashed', borderColor: 'control', color: 'text.secondary', '& .lucide': { width: 22, height: 22 } }}>
            <Plus aria-hidden />
          </ButtonBase>
        ) : (
          <Button color="inherit" startIcon={<Plus />} disabled={addDisabled} onClick={onAdd} sx={{ flexShrink: 0, color: 'text.secondary', justifyContent: 'flex-start' }}>Add exercises</Button>
        )}
      </Box>
    </Box>
  );
}
