import { Box, Button, Divider, Stack, TextField, Typography } from '@mui/material';
import { LogOut } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { pageWidth } from '../../theme';
import { AccountSection } from '../account/components/AccountSection';
import { ArtworkCredits } from '../account/components/ArtworkCredits';
import { useAuth } from '../auth';

export function AccountScreen() {
  // Logging out belongs to authentication, so it is the one working control here.
  const { signOut, signingOut } = useAuth();
  return (
    <>
      <PageHeader title="Account" />
      <Stack spacing={4} divider={<Divider />} sx={{ maxWidth: pageWidth.detail, pt: 3 }}>
        <Box>
          <Typography variant="h2" component="p">Sami Haddad</Typography>
          <Typography sx={{ mt: 0.5 }}>0912345678</Typography>
          <Typography variant="body2" color="text.secondary">Your phone number can’t be changed.</Typography>
        </Box>
        <AccountSection id="profile-heading" title="Profile">
          <Stack spacing={2.5} alignItems={{ xs: 'stretch', sm: 'flex-start' }}>
            <TextField label="Name" required fullWidth defaultValue="Sami Haddad" />
            <Button variant="contained">Save name</Button>
          </Stack>
        </AccountSection>
        <AccountSection id="password-heading" title="Change password">
          <Stack spacing={2.5} alignItems={{ xs: 'stretch', sm: 'flex-start' }}>
            {['Current password', 'New password', 'Confirm new password'].map((label) => <TextField key={label} label={label} type="password" required fullWidth />)}
            <Button variant="outlined">Change password</Button>
          </Stack>
        </AccountSection>
        <Box sx={{ pl: { md: '252px' } }}>
          <Button variant="outlined" startIcon={<LogOut />} loading={signingOut} onClick={() => void signOut()} sx={{ width: { xs: 1, sm: 'auto' } }}>Log out</Button>
        </Box>
        <ArtworkCredits />
      </Stack>
    </>
  );
}
