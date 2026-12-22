import { Alert, Button, Stack, TextField } from '@mui/material';
import { updateName, type User } from '../../../api/account';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useApiForm } from '../../../components/forms/useApiForm';
import { trimName, useAuth, validateName } from '../../auth';
import { AccountSection } from './AccountSection';

export function ProfileForm({ user }: { user: User }) {
  const { updateUser } = useAuth();
  const notify = useSnackbar();
  const form = useApiForm({ name: user.name });

  return (
    <AccountSection id="profile-heading" title="Profile">
      <Stack
        component="form"
        spacing={2.5}
        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        noValidate
        onSubmit={(event) => void form.submit(event, (values) => validateName(values.name), async ({ name }) => {
          const account = await updateName(trimName(name));
          updateUser(account);
          form.setValues({ name: account.name });
          notify('Name updated');
        })}
      >
        {form.message && <Alert severity="error" sx={{ alignSelf: 'stretch' }}>{form.message}</Alert>}
        <TextField label="Name" autoComplete="name" required fullWidth {...form.field('name')} />
        <Button
          type="submit"
          variant="contained"
          disabled={trimName(form.values.name) === user.name}
          loading={form.pending}
        >
          Save name
        </Button>
      </Stack>
    </AccountSection>
  );
}
