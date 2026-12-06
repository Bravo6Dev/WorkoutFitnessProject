import { Button, Divider, Stack } from '@mui/material';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import { PageHeader } from '../../../components/PageHeader';
import { useAuth } from '../../auth';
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
        <Button
          variant="outlined"
          startIcon={<LogoutOutlined />}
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
