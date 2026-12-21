import { Box, ButtonBase } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { accountDestination, ariaCurrent, mainDestinations } from './destinations';

export function DesktopNav() {
  const { pathname } = useLocation();
  return (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        gap: 0.5,
        position: 'sticky',
        top: 0,
        height: '100dvh',
        overflowY: 'auto',
        bgcolor: 'background.paper',
        p: 1.5,
      }}
    >
      {[...mainDestinations, accountDestination].map(({ path, title, icon: Icon }) => (
        <ButtonBase
          key={path}
          component={Link}
          to={path}
          aria-current={ariaCurrent(path, pathname)}
          sx={{
            flexDirection: 'column',
            flexShrink: 0,
            gap: 0.5,
            minHeight: 60,
            borderRadius: 1,
            color: 'text.secondary',
            fontSize: '0.75rem',
            fontWeight: 550,
            transition: 'color 160ms, background-color 160ms',
            '&:hover': { color: 'text.primary' },
            '&[aria-current]': { color: 'primary.main', bgcolor: 'background.raised', fontWeight: 700 },
            '&:last-of-type': { mt: 'auto' },
            '& .lucide': { width: 24, height: 24 },
          }}
        >
          <Icon aria-hidden />
          {title}
        </ButtonBase>
      ))}
    </Box>
  );
}
