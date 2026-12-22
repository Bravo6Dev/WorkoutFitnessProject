import type { ReactNode } from 'react';
import { Alert, Button, Skeleton, Stack } from '@mui/material';

export function HistoryLoadState({ error, retry, label, children }: {
  error: string;
  retry: () => void;
  label: string;
  /** Skeletons shaped like what is loading; three plain rows otherwise. */
  children?: ReactNode;
}) {
  if (error) {
    return <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>{error}</Alert>;
  }

  return (
    <Stack spacing={1} role="status" aria-label={label} aria-busy="true">
      {children ?? [0, 1, 2].map((row) => <Skeleton key={row} variant="rectangular" height={56} />)}
    </Stack>
  );
}
