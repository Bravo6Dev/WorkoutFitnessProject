import { Box } from '@mui/material';

/** A thin progress line. The same figure is always written nearby. */
export function Meter({ value, height = 4, track = 'divider', linear }: { value: number; height?: number; track?: string; linear?: boolean }) {
  return (
    <Box aria-hidden sx={{ height, bgcolor: track, borderRadius: 99, overflow: 'hidden' }}>
      <Box sx={{ height: 1, bgcolor: 'primary.main', transformOrigin: 'left', transform: `scaleX(${value})`, transition: linear ? 'transform 260ms linear' : 'transform 400ms cubic-bezier(.2, .8, .2, 1)' }} />
    </Box>
  );
}
