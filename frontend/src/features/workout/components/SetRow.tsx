import { memo } from 'react';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { X } from 'lucide-react';
import { touchTarget } from '../../../theme';
import { formatNumber } from '../../../utils/formatNumber';
import { focusKey, type WorkoutActions } from '../useWorkoutActions';
import type { WorkingSet } from '../workoutDraft';
import { CheckButton } from './CheckButton';
import { NumberField } from '../../../components/forms/NumberField';
import { Swipe } from '../../../components/Swipe';

const columns = {
  display: 'grid',
  gridTemplateColumns: {
    xs: '28px 1.25rem minmax(min(3.25rem, 15vw), .85fr) minmax(0, 1fr) minmax(0, 1fr) 48px',
    md: '32px 1.5rem minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) 48px',
  },
  columnGap: { xs: '6px', md: 1 },
  alignItems: 'center',
  px: 0.5,
  textAlign: 'center',
} as const;

export function SetHead() {
  return (
    <Box aria-hidden sx={{ ...columns, pb: 0.5, color: 'text.secondary', typography: 'caption', fontWeight: 600 }}>
      <span /><span>Set</span><span>Target</span><span>kg</span><span>Reps</span><span>Done</span>
    </Box>
  );
}

interface Props {
  exerciseId: number;
  exerciseName: string;
  set: WorkingSet;
  index: number;
  /** The set being worked on, shown large. */
  hero: boolean;
  weightError?: string;
  repsError?: string;
  disabled: boolean;
  actions: WorkoutActions;
}

export const SetRow = memo(function SetRow({ exerciseId, exerciseName, set, index, hero, weightError, repsError, disabled, actions }: Props) {
  const label = `${exerciseName} set ${index + 1}`;
  const errorId = `set-error-${exerciseId}-${set.id}`;
  const remove = () => actions.removeSet(exerciseId, set.id);
  const field = (name: 'weight' | 'reps', error?: string) => (
    <NumberField value={set[name]} decimal={name === 'weight'} hero={hero} done={set.done} disabled={disabled}
      invalid={!!error} describedBy={error ? errorId : undefined} focusId={focusKey.field(exerciseId, set.id, name)}
      label={`${label} ${name === 'weight' ? 'weight in kg' : 'reps'}`}
      onChange={(value) => actions.editSet(exerciseId, set.id, name, value)} />
  );
  const target = set.target ? `${formatNumber(set.target.weight)} × ${set.target.reps}` : '—';
  const check = (size?: number) => (
    <CheckButton size={size} checked={set.done} disabled={disabled} label={`${label} done`} focusId={focusKey.done(exerciseId, set.id)}
      onClick={() => actions.toggleSet(exerciseId, set.id, 'row')} />
  );
  const drop = (
    <ButtonBase aria-label={`Remove ${label}`} disabled={disabled} onClick={remove}
      sx={{ height: touchTarget, width: hero ? touchTarget : 1, flexShrink: 0, color: 'control', borderRadius: 1, '&:hover': { color: 'error.main' }, '& .lucide': { width: 18, height: 18 },
        // The compact column is narrower than a touch target, so the hit area reaches over the set number.
        ...(!hero && { '&::after': { content: '""', position: 'absolute', top: 0, bottom: 0, left: 0, width: touchTarget } }),
      }}>
      <X aria-hidden />
    </ButtonBase>
  );
  const error = (weightError || repsError) && (
    <Box id={errorId} role="alert" sx={{ px: 1, pt: 0.5, pb: 0.5, typography: 'caption', color: 'error.main' }}>
      {weightError && <div>Weight: {weightError}</div>}
      {repsError && <div>Reps: {repsError}</div>}
    </Box>
  );

  return (
    <Swipe onRemove={remove} disabled={disabled}>
      {hero ? (
        <Box sx={{ bgcolor: 'background.paper', borderRadius: '16px', p: 1.5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: -0.75, mr: -0.75 }}>
            <Stack direction="row" alignItems="baseline" flexWrap="wrap" columnGap={1.5}>
              <Typography variant="h3">Set {index + 1}</Typography>
              <Typography variant="body2" color="text.secondary">Target {target}</Typography>
            </Stack>
            {drop}
          </Stack>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) 68px', gap: 1, alignItems: 'end' }}>
            {(['weight', 'reps'] as const).map((name) => (
              <Box key={name}>
                <Typography aria-hidden variant="caption" component="p" color="text.secondary" textAlign="center">{name === 'weight' ? 'kg' : 'Reps'}</Typography>
                {field(name, name === 'weight' ? weightError : repsError)}
              </Box>
            ))}
            <Box sx={{ pb: '1px' }}>{check(68)}</Box>
          </Box>
          {error}
        </Box>
      ) : (
        <Box sx={{ borderRadius: 1, transition: 'background-color 200ms', bgcolor: set.done ? (theme) => alpha(theme.palette.primary.main, 0.1) : 'transparent' }}>
          <Box sx={{ ...columns, py: 0.5 }}>
            {drop}
            <Typography fontWeight={700} color={set.done ? 'text.primary' : 'text.secondary'}>{index + 1}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8125rem', md: '0.875rem' } }}>{target}</Typography>
            {field('weight', weightError)}
            {field('reps', repsError)}
            {check()}
          </Box>
          {error}
        </Box>
      )}
    </Swipe>
  );
});
