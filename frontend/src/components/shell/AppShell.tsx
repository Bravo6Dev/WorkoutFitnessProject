import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { mobileNavClearance, pageWidth } from '../../theme';
import { DesktopNav } from './DesktopNav';
import { MobileHeader } from './MobileHeader';
import { MobileNav } from './MobileNav';

export function AppShell() {
  return (
    <Box sx={{ display: { md: 'grid' }, gridTemplateColumns: '224px minmax(0, 1fr)', minHeight: '100dvh' }}>
      <DesktopNav />
      <MobileHeader />
      <Container
        component="main"
        maxWidth={false}
        sx={(theme) => ({
          maxWidth: `calc(${pageWidth.wide}px + ${theme.spacing(10)})`,
          px: { xs: 2, sm: 3, md: 5 },
          pt: { xs: 3, md: 5 },
          pb: { xs: `calc(${mobileNavClearance} + ${theme.spacing(4)})`, md: 6 },
        })}
      >
        <Outlet />
      </Container>
      <MobileNav />
    </Box>
  );
}
