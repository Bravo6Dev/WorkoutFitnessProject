import { Alert, Button, Skeleton, Stack } from '@mui/material';
import type { ReactNode } from 'react';
import { EmptyState } from '../../../components/EmptyState';
import type { useExerciseSearch } from '../hooks/useExerciseSearch';

type Props = Pick<ReturnType<typeof useExerciseSearch>, 'results' | 'refresh'> & {
  emptyMessage: string;
  children: ReactNode;
};

export function ExerciseResults({ results, refresh, emptyMessage, children }: Props) {
  if (!results) {
    return (
      <Stack spacing={0.5} role="status" aria-label="Loading exercises" aria-busy="true">
        {[1, 2, 3, 4].map((row) => <Skeleton key={row} height={48} />)}
      </Stack>
    );
  }
  if ('error' in results) {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={refresh}>Retry</Button>}>
        {results.error}
      </Alert>
    );
  }
  return children ?? <EmptyState message={emptyMessage} />;
}
