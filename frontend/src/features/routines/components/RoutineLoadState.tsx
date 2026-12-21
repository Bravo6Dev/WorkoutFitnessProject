import { Alert, Button, Skeleton, Stack } from '@mui/material';

export function RoutineLoadState({ error, retry }: { error?: string; retry: () => void }) {
  if (error) {
    return <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>{error}</Alert>;
  }

  return (
    <Stack spacing={1} role="status" aria-label="Loading routines" aria-busy="true">
      <Skeleton variant="rectangular" height={44} />
      <Skeleton variant="rectangular" height={52} />
      <Skeleton variant="rectangular" height={52} />
    </Stack>
  );
}
