import type { ReactNode } from 'react';
import { Box, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useDocumentTitle } from '../../../components/useDocumentTitle';
import { productName } from '../../../product';
import { surface } from '../../../theme';

interface Props {
  title: string;
  alternate: { text: string; label: string; path: string };
  children: ReactNode;
}

export function AuthFrame({ title, alternate, children }: Props) {
  useDocumentTitle(title);

  return (
    <Box component="main" sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', px: 2, py: 4 }}>
      <Stack spacing={2.5} sx={{ width: '100%', maxWidth: 460 }}>
        <Typography component="p" variant="h3" textAlign="center">
          {productName}
        </Typography>
        <Box sx={{ ...surface, p: { xs: 2.5, sm: 4 } }}>
          <Typography variant="h1">{title}</Typography>
          {children}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>
            {alternate.text}{' '}
            <Link
              component={RouterLink}
              to={alternate.path}
              sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, fontWeight: 650 }}
            >
              {alternate.label}
            </Link>
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
