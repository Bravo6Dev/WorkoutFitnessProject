import { Button, Divider, Stack } from '@mui/material';
import { LogOut } from 'lucide-react';
import { PageHeader } from '../../../components/PageHeader';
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
      <Stack spacing={3} divider={<Divider />} sx={{ maxWidth: 540, pt: 3 }}>
        <ProfileForm user={user} />
        <PasswordForm />
        <ArtworkCredits />
        <Button
          variant="outlined"
          startIcon={<LogOut />}
          loading={signingOut}
          onClick={() => void signOut()}
          sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
        >
          Log out
        </Button>
      </Stack>
    </>
  );
}
