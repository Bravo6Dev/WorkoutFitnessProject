import { Box, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Link, useLocation } from 'react-router-dom';
import { productName } from '../../product';
import { accountDestination, mainDestinations } from './destinations';

export function DesktopNav() {
  const pathname = useLocation().pathname.replace(/\/$/, '') || '/workout';
  return (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100dvh',
        overflowY: 'auto',
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        py: 3,
      }}
    >
      <Typography variant="h3" component="p" sx={{ px: 3, pb: 2.5, maxWidth: '18ch' }}>{productName}</Typography>
      <List disablePadding sx={{ px: 1.5 }}>
        {[...mainDestinations, accountDestination].map(({ path, title, icon: Icon }) => (
          <ListItemButton
            key={path}
            component={Link}
            to={path}
            aria-current={path === pathname ? 'page' : undefined}
            sx={(theme) => {
              const foreground = theme.palette.primary.contrastText;
              return {
                minHeight: 48,
                borderRadius: 1,
                '&:hover': { bgcolor: alpha(foreground, 0.1) },
                '&[aria-current="page"]': { bgcolor: alpha(foreground, 0.17) },
                '&[aria-current="page"] .MuiTypography-root': { fontWeight: 700 },
                '&.Mui-focusVisible': { outlineColor: foreground, outlineOffset: -3 },
              };
            }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}><Icon fontSize="small" /></ListItemIcon>
            <ListItemText primary={title} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
}
