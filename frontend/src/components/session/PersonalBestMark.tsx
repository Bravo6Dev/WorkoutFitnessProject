import { Box } from '@mui/material';
import { laneYellow } from '../../theme';

export function PersonalBestMark({ label = 'Personal best' }: { label?: string }) {
  return <Box component="abbr" title={label} sx={{
    bgcolor: laneYellow, color: 'text.primary', px: 0.5, py: 0.125, fontSize: '0.75rem',
    fontWeight: 700, fontVariantCaps: 'all-small-caps', letterSpacing: '0.02em', textDecoration: 'none',
  }}>PB</Box>;
}
