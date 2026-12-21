import { BottomNavigation, BottomNavigationAction, Box } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { mobileNavHeight } from '../../theme';
import { ariaCurrent, currentSection, mainDestinations } from './destinations';

export function MobileNav() {
  const { pathname } = useLocation();

  return (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{ display: { md: 'none' }, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)' }}
    >
      <BottomNavigation showLabels value={currentSection(pathname)} sx={{ height: mobileNavHeight }}>
        {mainDestinations.map(({ path, title, icon: Icon }) => (
          <BottomNavigationAction
            key={path}
            component={Link}
            to={path}
            value={path}
            icon={<Icon aria-hidden />}
            label={title}
            aria-current={ariaCurrent(path, pathname)}
            sx={{ '&.Mui-focusVisible': { outlineOffset: -3 }, '& .lucide': { width: 24, height: 24 } }}
          />
        ))}
      </BottomNavigation>
    </Box>
  );
}
