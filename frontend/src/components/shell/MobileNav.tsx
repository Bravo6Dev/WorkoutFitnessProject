import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { mobileNavHeight } from '../../theme';
import { mainDestinations } from './destinations';

export function MobileNav() {
  const pathname = useLocation().pathname.replace(/\/$/, '') || '/workout';

  return (
    <Paper
      component="nav"
      aria-label="Main navigation"
      square
      elevation={0}
      sx={{
        display: { md: 'none' },
        position: 'fixed',
        bottom: 0,
        insetInline: 0,
        zIndex: 'appBar',
        borderTop: 1,
        borderColor: 'divider',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <BottomNavigation showLabels value={pathname} sx={{ height: mobileNavHeight }}>
        {mainDestinations.map(({ path, title, icon: Icon }) => (
          <BottomNavigationAction
            key={path}
            component={Link}
            to={path}
            value={path}
            icon={<Icon />}
            label={title}
            aria-current={path === pathname ? 'page' : undefined}
            sx={{ '&.Mui-focusVisible': { outlineOffset: -3 } }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
