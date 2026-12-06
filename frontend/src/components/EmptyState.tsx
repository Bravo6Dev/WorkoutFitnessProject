import { Box, Typography } from '@mui/material';

export function EmptyState({ message }: { message: string }) {
  return (
    <Box sx={{ px: { xs: 2, sm: 3 }, py: 4, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  );
}
