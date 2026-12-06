import { TableCell, TextField } from '@mui/material';
import type { FieldErrors } from '../../api/client';
import { touchTarget } from '../../theme';

export function SetFields({ set, label, path, fields, disabled, required, onChange }: {
  set: { weight: string; reps: string };
  label: string;
  path: string;
  fields: FieldErrors;
  disabled: boolean;
  required?: boolean;
  onChange: (field: 'weight' | 'reps', value: string) => void;
}) {
  return (['weight', 'reps'] as const).map((field) => (
    <TableCell key={field} align="right" sx={{ verticalAlign: 'top' }}>
      <TextField size="small" fullWidth required={required} disabled={disabled} value={set[field]} error={!!fields[`${path}.${field}`]}
        helperText={fields[`${path}.${field}`]} onChange={(event) => onChange(field, event.target.value)}
        slotProps={{ htmlInput: { inputMode: field === 'weight' ? 'decimal' : 'numeric', 'aria-label': `${label} ${field === 'weight' ? 'weight in kg' : 'reps'}` } }}
        sx={{
          '& input': { boxSizing: 'border-box', minHeight: touchTarget, textAlign: 'right', px: { xs: 0.75, sm: 1.5 } },
          '& .MuiFormHelperText-root': { mx: 0, overflowWrap: 'anywhere' },
        }} />
    </TableCell>
  ));
}
