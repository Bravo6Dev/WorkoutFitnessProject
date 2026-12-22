import { Alert, Button, Stack } from '@mui/material';
import { changePassword, type PasswordChange } from '../../../api/account';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { PasswordField } from '../../../components/forms/PasswordField';
import { useApiForm } from '../../../components/forms/useApiForm';
import { validateConfirmation, validatePassword } from '../../auth';
import { AccountSection } from './AccountSection';

const initialValues = { currentPassword: '', newPassword: '', newPasswordConfirmation: '' };

function validate(values: PasswordChange) {
  const { currentPassword, newPassword, newPasswordConfirmation } = values;
  const errors = {
    ...validatePassword(currentPassword, 'currentPassword'),
    ...validatePassword(newPassword, 'newPassword'),
    ...validateConfirmation(newPassword, newPasswordConfirmation, 'newPasswordConfirmation'),
  };
  if (!errors.newPassword && currentPassword === newPassword) {
    errors.newPassword = 'Choose a different password.';
  }
  return errors;
}

export function PasswordForm() {
  const notify = useSnackbar();
  const form = useApiForm(initialValues);

  return (
    <AccountSection id="password-heading" title="Change password">
      <Stack
        component="form"
        spacing={2.5}
        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        noValidate
        onSubmit={(event) => void form.submit(event, validate, async (values) => {
          await changePassword(values);
          form.setValues(initialValues);
          notify('Password changed');
        })}
      >
        {form.message && <Alert severity="error" sx={{ alignSelf: 'stretch' }}>{form.message}</Alert>}
        <PasswordField
          label="Current password"
          required
          fullWidth
          autoComplete="current-password"
          {...form.field('currentPassword')}
        />
        <PasswordField
          label="New password"
          required
          fullWidth
          autoComplete="new-password"
          {...form.field('newPassword', '8–64 characters')}
        />
        <PasswordField
          label="Confirm new password"
          required
          fullWidth
          autoComplete="new-password"
          {...form.field('newPasswordConfirmation')}
        />
        {/* Outlined so the page's one lime button is Save name, which lights only once the name has changed. */}
        <Button type="submit" variant="outlined" loading={form.pending}>Change password</Button>
      </Stack>
    </AccountSection>
  );
}
