import { Chip } from '@mui/material';
import { laneYellow } from '../../theme';

export function PersonalBestMark({ label = 'Personal best' }: { label?: string }) {
  return <Chip label={<abbr title={label} style={{ textDecoration: 'none' }}>PB</abbr>} size="small" sx={{ bgcolor: laneYellow, color: 'text.primary', fontWeight: 700 }} />;
}
