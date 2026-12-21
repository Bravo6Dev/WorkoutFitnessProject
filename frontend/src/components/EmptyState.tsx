import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { surface } from '../theme';

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <Box sx={{ ...surface, px: { xs: 2, sm: 3 }, py: 3 }}>
      <Typography color="text.secondary">{message}</Typography>
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}
