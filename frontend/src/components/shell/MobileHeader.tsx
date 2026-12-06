import { useState } from 'react';
import { AppBar, IconButton, ListItemIcon, Menu, MenuItem, Toolbar, Typography } from '@mui/material';
import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import PersonOutline from '@mui/icons-material/PersonOutline';
import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { productName } from '../../product';

export function MobileHeader() {
  const { signOut, signingOut } = useAuth();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const closeMenu = () => setAnchor(null);

  return (
    <AppBar position="sticky" elevation={0} sx={{ display: { md: 'none' } }}>
      <Toolbar sx={{ justifyContent: 'space-between', gap: 1 }}>
        <Typography component="p" variant="h3" sx={{ fontSize: '1rem' }}>{productName}</Typography>
        <IconButton
          id="account-menu-toggle"
          color="inherit"
          aria-label="Account options"
          aria-controls={anchor ? 'account-menu' : undefined}
          aria-expanded={Boolean(anchor)}
          aria-haspopup="menu"
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{ minWidth: 44, minHeight: 44, '&.Mui-focusVisible': { outlineColor: 'primary.contrastText' } }}
        >
          <AccountCircleOutlined />
        </IconButton>
        <Menu
          id="account-menu"
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={closeMenu}
          slotProps={{ list: { 'aria-labelledby': 'account-menu-toggle' } }}
        >
          <MenuItem component={Link} to="/account" onClick={closeMenu} sx={{ minHeight: 44 }}>
            <ListItemIcon><PersonOutline fontSize="small" /></ListItemIcon>
            Account
          </MenuItem>
          <MenuItem
            disabled={signingOut}
            sx={{ minHeight: 44 }}
            onClick={() => { closeMenu(); void signOut(); }}
          >
            <ListItemIcon><LogoutOutlined fontSize="small" /></ListItemIcon>
            Log out
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
