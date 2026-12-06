import { Box, Typography } from '@mui/material';

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <Box component="header" sx={{ pb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
      <Typography variant="h1">{title}</Typography>
      {description && <Typography color="text.secondary" sx={{ mt: 0.75 }}>{description}</Typography>}
    </Box>
  );
}
