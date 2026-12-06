import { Alert, Button, Stack, TextField } from '@mui/material';
import { useApiForm } from '../../../components/forms/useApiForm';
import { PasswordField } from '../../../components/forms/PasswordField';
import { validatePassword, validatePhone } from '../accountValidation';
import { AuthFrame } from '../components/AuthFrame';
import { useAuth } from '../context/auth-context';

export function LoginScreen() {
  const { signIn } = useAuth();
  const form = useApiForm({ phone: '', password: '' });

  return (
    <AuthFrame title="Log in" alternate={{ text: 'New here?', label: 'Create an account', path: '/register' }}>
      <Stack
        component="form"
        spacing={2.5}
        sx={{ pt: 3 }}
        noValidate
        onSubmit={(event) => void form.submit(event, (values) => ({
          ...validatePhone(values.phone),
          ...validatePassword(values.password, 'password'),
        }), signIn)}
      >
        {form.message && <Alert severity="error">{form.message}</Alert>}
        <TextField
          label="Phone number"
          required
          type="tel"
          autoComplete="username"
          {...form.field('phone', '10 digits starting with 09')}
        />
        <PasswordField label="Password" required autoComplete="current-password" {...form.field('password')} />
        <Button type="submit" variant="contained" loading={form.pending}>Log in</Button>
      </Stack>
    </AuthFrame>
  );
}
