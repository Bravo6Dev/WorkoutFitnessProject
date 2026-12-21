import { Box } from '@mui/material';

export function PersonalBestMark({ label = 'Personal record' }: { label?: string }) {
  return <Box component="abbr" title={label} sx={{
    display: 'inline-block', bgcolor: 'record.main', color: 'record.contrastText', px: 0.75, borderRadius: '6px',
    fontSize: '0.75rem', fontWeight: 750, lineHeight: '20px', textDecoration: 'none',
  }}>PB</Box>;
}
