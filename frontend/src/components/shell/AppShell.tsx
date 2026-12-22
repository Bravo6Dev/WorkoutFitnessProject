import { useState } from 'react';
import { Box, Container, Link } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { draftKey, readDraft, ResumeBar } from '../../features/workout';
import { dockHeight, pageWidth, paneQuery, railWidth, touchTarget } from '../../theme';
import { BodySprite } from '../exercise/MuscleFigure';
import { DesktopNav } from './DesktopNav';
import { currentSection } from './destinations';
import { DockContext } from './dock-context';
import { MobileNav } from './MobileNav';
import { useDockHeight } from './useDockHeight';

export function AppShell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const storageKey = user && currentSection(pathname) !== '/workout' ? draftKey(user.id) : null;
  const resuming = storageKey !== null && readDraft(storageKey) !== null;
  // Home and the live workout lay out their own full-width panes.
  const fullBleed = currentSection(pathname) === '/workout';
  const [stack, setStack] = useState<HTMLElement | null>(null);
  const [dock, setDock] = useState<HTMLElement | null>(null);
  useDockHeight(stack);

  return (
    <Box sx={{ display: { md: 'grid' }, gridTemplateColumns: `${railWidth}px minmax(0, 1fr)`, minHeight: '100dvh' }}>
      <BodySprite />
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
        disableGutters={fullBleed}
        sx={(theme) => ({
          '&:focus': { outline: 'none' },
          minWidth: 0,
          ...(fullBleed ? {
            display: 'flex',
            flexDirection: 'column',
            pb: dockHeight,
            [paneQuery]: { height: '100dvh' },
          } : {
            maxWidth: `calc(${pageWidth.wide}px + ${theme.spacing(10)})`,
            px: { xs: 2, sm: 3, md: 5 },
            pt: { xs: 1.5, md: 4 },
            pb: `calc(${dockHeight} + ${theme.spacing(4)})`,
          }),
        })}
      >
        <DockContext.Provider value={dock}>
          <Outlet />
        </DockContext.Provider>
      </Container>
      <Box ref={setStack} sx={{ position: 'fixed', bottom: 0, left: { xs: 0, md: railWidth }, right: 0, zIndex: 'appBar' }}>
        <div ref={setDock} />
        {resuming && <ResumeBar storageKey={storageKey} />}
        <MobileNav />
      </Box>
    </Box>
  );
}
