import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <Box sx={{ px: { xs: 2, sm: 3 }, py: 4, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
      <Typography color="text.secondary">{message}</Typography>
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}
