import { Box } from '@mui/material';
import { Trophy } from 'lucide-react';

export function PersonalBestMark({ label = 'Personal record', detail }: { label?: string; detail?: string }) {
  return <Box component="abbr" title={label} sx={{
    display: 'inline-flex', alignItems: 'center', gap: 0.5, bgcolor: 'record.main', color: 'record.contrastText', px: 0.75, borderRadius: '6px',
    fontSize: '0.75rem', fontWeight: 750, lineHeight: '20px', textDecoration: 'none',
    '& .lucide': { width: 12, height: 12, strokeWidth: 2.25 },
  }}>{detail ? <><Trophy aria-hidden />PB {detail}</> : 'PB'}</Box>;
}
