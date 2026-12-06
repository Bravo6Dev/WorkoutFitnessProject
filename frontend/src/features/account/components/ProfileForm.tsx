import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { updateName, type User } from '../../../api/account';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { useApiForm } from '../../../components/forms/useApiForm';
import { trimName, useAuth, validateName } from '../../auth';

export function ProfileForm({ user }: { user: User }) {
  const { updateUser } = useAuth();
  const notify = useSnackbar();
  const form = useApiForm({ name: user.name });

  return (
    <Stack component="section" aria-labelledby="profile-heading" spacing={2}>
      <Typography id="profile-heading" variant="h2">Profile</Typography>
      <Stack
        component="form"
        spacing={2.5}
        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        noValidate
        onSubmit={(event) => void form.submit(event, (values) => validateName(values.name), async ({ name }) => {
          const account = await updateName(trimName(name));
          updateUser(account);
          form.setValues({ name: account.name });
          notify('Name updated.');
        })}
      >
        {form.message && <Alert severity="error" sx={{ alignSelf: 'stretch' }}>{form.message}</Alert>}
        <TextField
          id="account-phone"
          label="Phone number"
          value={user.phone}
          helperText="Your phone number can’t be changed."
          slotProps={{ input: { readOnly: true } }}
          fullWidth
        />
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
    </Stack>
  );
}
