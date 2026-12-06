import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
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
        maxWidth="lg"
        sx={{ px: { xs: 2, sm: 3, md: 5 }, pt: { xs: 3, md: 5 }, pb: { xs: 'calc(88px + env(safe-area-inset-bottom))', md: 6 } }}
      >
        <Outlet />
      </Container>
      <MobileNav />
    </Box>
  );
}
