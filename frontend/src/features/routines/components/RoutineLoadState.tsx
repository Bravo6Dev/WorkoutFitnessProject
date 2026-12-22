import { Alert, Box, Button, Skeleton } from '@mui/material';
import { surface } from '../../../theme';

export function RoutineLoadState({ error, retry }: { error?: string; retry: () => void }) {
  if (error) {
    return <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>{error}</Alert>;
  }

  return (
    <Box role="status" aria-label="Loading routines" aria-busy="true" sx={{ ...surface, '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
      {[0, 1, 2].map((row) => (
        <Box key={row} sx={{ px: 2, py: 1.5 }}>
          <Skeleton width="40%" />
          <Skeleton width="65%" />
          <Skeleton width="30%" />
        </Box>
      ))}
    </Box>
  );
}
