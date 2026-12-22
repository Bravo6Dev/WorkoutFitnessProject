import { InputBase } from '@mui/material';

export function NumberField({ value, onChange, label, decimal, hero, done, disabled, invalid, describedBy, focusId }: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  decimal?: boolean;
  hero?: boolean;
  done?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  focusId: string;
}) {
  return (
    <InputBase value={value} placeholder="–" disabled={disabled}
      onChange={(event) => onChange(event.target.value.replace(',', '.'))}
      onFocus={(event) => event.target.select()}
      // Otherwise the click that focuses the field drops the selection again.
      onMouseUp={(event) => event.preventDefault()}
      inputProps={{ inputMode: decimal ? 'decimal' : 'numeric', autoComplete: 'off', 'aria-label': label, 'aria-invalid': invalid || undefined, 'aria-describedby': describedBy, 'data-focus': focusId }}
      sx={{
        width: 1, borderRadius: 1, bgcolor: done ? 'transparent' : 'background.raised', border: '1.5px solid', borderColor: invalid ? 'error.main' : 'transparent',
        transition: 'border-color 140ms, background-color 140ms',
        '&:hover': { borderColor: invalid ? 'error.main' : 'control' },
        '&.Mui-focused': { borderColor: invalid ? 'error.main' : 'primary.main', bgcolor: 'background.raised' },
        '& input': {
          textAlign: 'center', p: 0, height: hero ? '4.25rem' : '2.75rem', fontWeight: hero ? 750 : 700, letterSpacing: hero ? '-0.03em' : 0,
          // Capped by the viewport so large text settings cannot clip the figure.
          fontSize: hero ? 'min(2.25rem, 11vw)' : 'min(1.125rem, 6vw)',
        },
      }} />
  );
}
