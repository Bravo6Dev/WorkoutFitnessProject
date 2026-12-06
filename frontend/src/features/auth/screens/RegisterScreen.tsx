import { Alert, Button, Stack, TextField } from '@mui/material';
import { useApiForm } from '../../../components/forms/useApiForm';
import { PasswordField } from '../../../components/forms/PasswordField';
import { trimName, validateConfirmation, validateName, validatePassword, validatePhone } from '../accountValidation';
import { AuthFrame } from '../components/AuthFrame';
import { useAuth } from '../context/auth-context';

export function RegisterScreen() {
  const { signUp } = useAuth();
  const form = useApiForm({ name: '', phone: '', password: '', passwordConfirmation: '' });

  return (
    <AuthFrame title="Create an account" alternate={{ text: 'Already registered?', label: 'Log in', path: '/login' }}>
      <Stack
        component="form"
        spacing={2.5}
        sx={{ pt: 3 }}
        noValidate
        onSubmit={(event) => void form.submit(event, (values) => ({
          ...validateName(values.name),
          ...validatePhone(values.phone),
          ...validatePassword(values.password, 'password'),
          ...validateConfirmation(values.password, values.passwordConfirmation, 'passwordConfirmation'),
        }), (values) => signUp({ ...values, name: trimName(values.name) }))}
      >
        {form.message && <Alert severity="error">{form.message}</Alert>}
        <TextField label="Name" autoComplete="name" required {...form.field('name')} />
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="username"
          required
          {...form.field('phone', '10 digits starting with 09')}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          required
          {...form.field('password', '8–64 characters')}
        />
        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          required
          {...form.field('passwordConfirmation')}
        />
        <Button type="submit" variant="contained" loading={form.pending}>Create account</Button>
      </Stack>
    </AuthFrame>
  );
}
