import { IconButton } from '@mui/material';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../features/auth';
import { touchTarget } from '../../theme';

/** Phone only: the desktop rail has its own Log out. */
export function AccountMenu() {
  const { signOut, signingOut } = useAuth();

  return (
    <IconButton
      aria-label="Log out"
      disabled={signingOut}
      onClick={() => void signOut()}
      sx={{ display: { md: 'none' }, width: touchTarget, height: touchTarget, mr: -1.25, flexShrink: 0, '& .lucide': { width: 24, height: 24 } }}
    >
      <LogOut />
    </IconButton>
  );
}
