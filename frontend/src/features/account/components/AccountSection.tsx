import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

/** A titled part of the account page: the title sits beside its content where there is room. */
export function AccountSection({ id, title, quiet, children }: { id: string; title: string; quiet?: boolean; children: ReactNode }) {
  return (
    <Box component="section" aria-labelledby={id} sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '220px minmax(0, 1fr)' }, alignItems: 'start', columnGap: 4, rowGap: 2 }}>
      <Typography id={id} component="h2" variant={quiet ? 'h3' : 'h2'} color={quiet ? 'text.secondary' : undefined}>{title}</Typography>
      <Box sx={{ minWidth: 0, maxWidth: 460 }}>{children}</Box>
    </Box>
  );
}
