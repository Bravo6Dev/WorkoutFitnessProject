import { Alert, Button, Skeleton, Stack } from '@mui/material';

export function HistoryLoadState({ error, retry, label }: { error: string; retry: () => void; label: string }) {
  if (error) {
    return <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>{error}</Alert>;
  }

  return (
    <Stack spacing={1} role="status" aria-label={label} aria-busy="true">
      <Skeleton variant="rectangular" height={56} />
      <Skeleton variant="rectangular" height={56} />
      <Skeleton variant="rectangular" height={56} />
    </Stack>
  );
}
