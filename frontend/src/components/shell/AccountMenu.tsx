import { useState } from 'react';
import { IconButton, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { CircleUserRound, LogOut, UserRound } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { touchTarget } from '../../theme';

/** Phone only: the desktop rail links to Account directly. */
export function AccountMenu() {
  const { signOut, signingOut } = useAuth();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const closeMenu = () => setAnchor(null);
  const onAccount = useLocation().pathname === '/account';

  return (
    <>
      <IconButton
        id="account-menu-toggle"
        aria-label="Account options"
        aria-controls={anchor ? 'account-menu' : undefined}
        aria-expanded={Boolean(anchor)}
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ color: onAccount ? 'primary.main' : undefined, display: { md: 'none' }, width: touchTarget, height: touchTarget, mr: -1.25, flexShrink: 0, '& .lucide': { width: 24, height: 24 } }}
      >
        <CircleUserRound />
      </IconButton>
      <Menu
        id="account-menu"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ list: { 'aria-labelledby': 'account-menu-toggle' } }}
      >
        <MenuItem component={Link} to="/account" state={{ focusHeading: true }} aria-current={onAccount ? 'page' : undefined} onClick={closeMenu}>
          <ListItemIcon><UserRound /></ListItemIcon>
          Account
        </MenuItem>
        <MenuItem disabled={signingOut} onClick={() => { closeMenu(); void signOut(); }}>
          <ListItemIcon><LogOut /></ListItemIcon>
          Log out
        </MenuItem>
      </Menu>
    </>
  );
}
