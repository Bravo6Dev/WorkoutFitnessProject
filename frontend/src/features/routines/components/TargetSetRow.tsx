import { Box, ButtonBase, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, ChevronsUpDown, X } from 'lucide-react';
import type { FieldErrors } from '../../../api/client';
import { NumberField } from '../../../components/forms/NumberField';
import { Swipe } from '../../../components/Swipe';
import { touchTarget } from '../../../theme';
import type { SetDraft } from '../routineDraft';
import { ActionMenu } from './ActionMenu';
import { setColumns } from './setColumns';

export function TargetSetRow({ exerciseId, exerciseName, set, index, count, disabled, errors, onChange, onMove, onRemove }: {
  exerciseId: number;
  exerciseName: string;
  set: SetDraft;
  index: number;
  count: number;
  disabled: boolean;
  errors: FieldErrors;
  onChange: (field: 'targetWeight' | 'targetReps', value: string) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  const label = `${exerciseName} set ${index + 1}`;
  const path = `exercises.${exerciseId}.sets.${set.key}`;
  const errorId = `${path}.error`;
  const weightError = errors[`${path}.targetWeight`];
  const repsError = errors[`${path}.targetReps`];
  const only = count === 1;
  const field = (name: 'targetWeight' | 'targetReps', error?: string) => (
    <NumberField value={set[name]} decimal={name === 'targetWeight'} disabled={disabled} invalid={!!error} describedBy={error ? errorId : undefined}
      focusId={`${path}.${name}`} label={`${label} ${name === 'targetWeight' ? 'target kg' : 'target reps'}`}
      onChange={(value) => onChange(name, value)} />
  );

  return (
    <Box component="li">
      <Swipe onRemove={onRemove} disabled={disabled || only}>
        <Box sx={{ ...setColumns, py: 0.5 }}>
          <ActionMenu label={`Move ${label}`} focusId={`set-menu-${exerciseId}-${set.key}`} disabled={disabled || only} actions={[
            { label: 'Move up', icon: <ArrowUp />, disabled: index === 0, onClick: () => onMove(-1) },
            { label: 'Move down', icon: <ArrowDown />, disabled: index === count - 1, onClick: () => onMove(1) },
          ]}>
            <Typography component="span" fontWeight={700}>{index + 1}</Typography>
            {!only && <ChevronsUpDown aria-hidden style={{ width: 14, height: 14 }} />}
          </ActionMenu>
          {field('targetWeight', weightError)}
          {field('targetReps', repsError)}
          <ButtonBase aria-label={`Remove ${label}`} data-focus={`set-remove-${exerciseId}-${set.key}`} disabled={disabled || only} onClick={onRemove}
            sx={{ width: touchTarget, height: touchTarget, borderRadius: 1, color: 'control', '&:hover': { color: 'error.main' }, '&.Mui-disabled': { opacity: 0.35 }, '& .lucide': { width: 18, height: 18 } }}>
            <X aria-hidden />
          </ButtonBase>
        </Box>
        {(weightError || repsError) && (
          <Box id={errorId} role="alert" sx={{ px: 1, pb: 0.5, typography: 'caption', color: 'error.main' }}>
            {weightError && <div>Weight: {weightError}</div>}
            {repsError && <div>Reps: {repsError}</div>}
          </Box>
        )}
      </Swipe>
    </Box>
  );
}
