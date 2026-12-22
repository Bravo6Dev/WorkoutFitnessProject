import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { touchTarget } from '../../../theme';

export type Period = 7 | 30 | 90 | 'all' | 'custom';

const periods: [Period, string][] = [[7, '7 days'], [30, '30 days'], [90, '90 days'], ['all', 'All time'], ['custom', 'Custom']];

/** Radio buttons drawn as chips: they wrap at large text sizes and are announced as one exclusive choice. */
export function PeriodControl({ value, onChange }: { value: Period; onChange: (next: Period) => void }) {
  return (
    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
      <Box component="legend" sx={visuallyHidden}>Workout period</Box>
      {periods.map(([period, label]) => (
        <Box component="label" key={period} sx={{ position: 'relative', display: 'flex', flex: { xs: '1 0 auto', sm: '0 0 auto' } }}>
          <Box component="input" type="radio" name="stats-period" checked={value === period} onChange={() => onChange(period)}
            sx={{
              position: 'absolute', inset: 0, width: 1, height: 1, m: 0, opacity: 0, cursor: 'pointer',
              '&:checked + span': { bgcolor: 'primary.main', color: 'primary.contrastText' },
              '&:not(:checked):hover + span': { color: 'text.primary' },
              '&:focus-visible + span': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
            }} />
          <Box component="span" sx={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: touchTarget, minWidth: touchTarget,
            px: { xs: 1, sm: 2 }, borderRadius: 1, bgcolor: 'background.raised', color: 'text.secondary',
            typography: 'caption', fontWeight: 600, whiteSpace: 'nowrap', pointerEvents: 'none', transition: 'background-color 160ms',
          }}>{label}</Box>
        </Box>
      ))}
    </Box>
  );
}
