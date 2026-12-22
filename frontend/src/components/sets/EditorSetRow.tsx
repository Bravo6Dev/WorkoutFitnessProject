import { Box, ButtonBase, Typography } from '@mui/material';
import { ArrowDown, ArrowUp, ChevronsUpDown, X } from 'lucide-react';
import { touchTarget } from '../../theme';
import { ActionMenu } from '../ActionMenu';
import { NumberField } from '../forms/NumberField';
import { Swipe } from '../Swipe';
import { setColumns } from './setColumns';

interface Cell {
  value: string;
  error?: string;
  label: string;
  focusId: string;
  onChange: (value: string) => void;
}

/** One editable set: its number (which opens the move actions), kg, reps and remove. */
export function EditorSetRow({ label, focusKey, errorId, index, count, disabled, weight, reps, onMove, onRemove }: {
  label: string;
  /** Ends the `data-focus` marks of the row's two buttons. */
  focusKey: string;
  errorId: string;
  index: number;
  count: number;
  disabled: boolean;
  weight: Cell;
  reps: Cell;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  const only = count === 1;
  const field = ({ value, error, label: name, focusId, onChange }: Cell, decimal?: boolean) => (
    <NumberField value={value} decimal={decimal} disabled={disabled} invalid={!!error} describedBy={error ? errorId : undefined}
      focusId={focusId} label={name} onChange={onChange} />
  );

  return (
    <Box component="li">
      <Swipe onRemove={onRemove} disabled={disabled || only}>
        <Box sx={{ ...setColumns, py: 0.5 }}>
          <ActionMenu label={`Move ${label}`} focusId={`set-menu-${focusKey}`} disabled={disabled || only} actions={[
            { label: 'Move up', icon: <ArrowUp />, disabled: index === 0, onClick: () => onMove(-1) },
            { label: 'Move down', icon: <ArrowDown />, disabled: index === count - 1, onClick: () => onMove(1) },
          ]}>
            <Typography component="span" fontWeight={700}>{index + 1}</Typography>
            {!only && <ChevronsUpDown aria-hidden style={{ width: 14, height: 14 }} />}
          </ActionMenu>
          {field(weight, true)}
          {field(reps)}
          <ButtonBase aria-label={`Remove ${label}`} data-focus={`set-remove-${focusKey}`} disabled={disabled || only} onClick={onRemove}
            sx={{ width: touchTarget, height: touchTarget, borderRadius: 1, color: 'control', '&:hover': { color: 'error.main' }, '&.Mui-disabled': { opacity: 0.35 }, '& .lucide': { width: 18, height: 18 } }}>
            <X aria-hidden />
          </ButtonBase>
        </Box>
        {(weight.error || reps.error) && (
          <Box id={errorId} role="alert" sx={{ px: 1, pb: 0.5, typography: 'caption', color: 'error.main' }}>
            {weight.error && <div>Weight: {weight.error}</div>}
            {reps.error && <div>Reps: {reps.error}</div>}
          </Box>
        )}
      </Swipe>
    </Box>
  );
}
