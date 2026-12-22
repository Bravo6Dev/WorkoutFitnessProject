import { Box, ButtonBase } from '@mui/material';
import { LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { ariaCurrent, mainDestinations } from './destinations';

export function DesktopNav() {
  const { pathname } = useLocation();
  const { signOut, signingOut } = useAuth();
  const itemSx = {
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
    '& .lucide': { width: 24, height: 24 },
  };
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
      {mainDestinations.map(({ path, title, icon: Icon }) => (
        <ButtonBase
          key={path}
          component={Link}
          to={path}
          aria-current={ariaCurrent(path, pathname)}
          sx={itemSx}
        >
          <Icon aria-hidden />
          {title}
        </ButtonBase>
      ))}
      <ButtonBase disabled={signingOut} onClick={() => void signOut()} sx={{ ...itemSx, mt: 'auto' }}>
        <LogOut aria-hidden />
        Log out
      </ButtonBase>
    </Box>
  );
}
