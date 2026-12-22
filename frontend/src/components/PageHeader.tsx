import { useEffect, useRef, type ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { AccountMenu } from './shell/AccountMenu';
import { useDocumentTitle } from './useDocumentTitle';

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { state, key } = useLocation();
  const focusHeading = Boolean((state as { focusHeading?: boolean } | null)?.focusHeading);
  useDocumentTitle(title);

  // The account menu goes away on navigation, so focus would otherwise fall back to the document.
  useEffect(() => {
    if (focusHeading) heading.current?.focus();
  }, [focusHeading, key]);

  return (
    <Box component="header">
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1}>
        <Typography ref={heading} tabIndex={-1} variant="h1"
          sx={{ minWidth: 0, overflowWrap: 'anywhere', py: { xs: 0.75, md: 0 }, '&:focus': { outline: 'none' } }}>{title}</Typography>
        <Stack direction="row" alignItems="center" gap={1} sx={{ flexShrink: 0 }}>
          {action}
          <AccountMenu />
        </Stack>
      </Stack>
      {description && <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: '70ch' }}>{description}</Typography>}
    </Box>
  );
}
