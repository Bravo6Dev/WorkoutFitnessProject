import { Box, Container, GlobalStyles, Link } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { draftKey, readDraft, ResumeBar } from '../../features/workout';
import { dockHeight, mobileNavHeight, pageWidth, railWidth, resumeBarHeight, touchTarget } from '../../theme';
import { DesktopNav } from './DesktopNav';
import { currentSection } from './destinations';
import { MobileNav } from './MobileNav';

export function AppShell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const storageKey = user && currentSection(pathname) !== '/workout' ? draftKey(user.id) : null;
  const resuming = storageKey !== null && readDraft(storageKey) !== null;
  const barHeight = resuming ? resumeBarHeight : '0px';

  return (
    <Box sx={{ display: { md: 'grid' }, gridTemplateColumns: `${railWidth}px minmax(0, 1fr)`, minHeight: '100dvh' }}>
      <GlobalStyles styles={(theme) => ({
        ':root': {
          '--dock-height': `calc(${mobileNavHeight + 1}px + ${barHeight} + env(safe-area-inset-bottom))`,
          [theme.breakpoints.up('md')]: { '--dock-height': barHeight },
        },
      })} />
      <Link href="#main-content" underline="none"
        onClick={(event) => {
          // Following the hash would add a history entry, so move focus directly.
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
        sx={{
          position: 'fixed', top: 8, left: 8, zIndex: 'tooltip', display: 'flex', alignItems: 'center', minHeight: touchTarget, px: 2,
          borderRadius: 1, bgcolor: 'background.raised', color: 'text.primary', fontWeight: 650,
          '&:not(:focus)': { transform: 'translateY(-200%)' },
        }}>
        Skip to content
      </Link>
      <DesktopNav />
      <Container
        component="main"
        id="main-content"
        tabIndex={-1}
        maxWidth={false}
        sx={(theme) => ({
          '&:focus': { outline: 'none' },
          maxWidth: `calc(${pageWidth.wide}px + ${theme.spacing(10)})`,
          px: { xs: 2, sm: 3, md: 5 },
          pt: { xs: 1.5, md: 4 },
          pb: `calc(${dockHeight} + ${theme.spacing(4)})`,
        })}
      >
        <Outlet />
      </Container>
      <Box sx={{ position: 'fixed', bottom: 0, left: { xs: 0, md: railWidth }, right: 0, zIndex: 'appBar' }}>
        {resuming && <ResumeBar storageKey={storageKey} />}
        <MobileNav />
      </Box>
    </Box>
  );
}
