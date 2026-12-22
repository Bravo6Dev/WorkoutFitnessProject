import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import { LogOut } from 'lucide-react';
import { PageHeader } from '../../../components/PageHeader';
import { pageWidth } from '../../../theme';
import { useAuth } from '../../auth';
import { ArtworkCredits } from '../components/ArtworkCredits';
import { PasswordForm } from '../components/PasswordForm';
import { ProfileForm } from '../components/ProfileForm';

export function AccountScreen() {
  const { user, signOut, signingOut } = useAuth();
  if (!user) return null;

  return (
    <>
      <PageHeader title="Account" />
      <Stack spacing={4} divider={<Divider />} sx={{ maxWidth: pageWidth.detail, pt: 3 }}>
        <Box sx={{ overflowWrap: 'anywhere' }}>
          <Typography variant="h2" component="p">{user.name}</Typography>
          <Typography sx={{ mt: 0.5 }}>{user.phone}</Typography>
          <Typography variant="body2" color="text.secondary">Your phone number can’t be changed.</Typography>
        </Box>
        <ProfileForm user={user} />
        <PasswordForm />
        {/* Starts in the column the fields use on wide screens. */}
        <Box sx={{ pl: { md: '252px' } }}>
          <Button
            variant="outlined"
            startIcon={<LogOut />}
            loading={signingOut}
            onClick={() => void signOut()}
            sx={{ width: { xs: 1, sm: 'auto' } }}
          >
            Log out
          </Button>
        </Box>
        <ArtworkCredits />
      </Stack>
    </>
  );
}
