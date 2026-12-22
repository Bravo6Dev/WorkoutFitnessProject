import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';
import { useScrollReset } from './components/shell/useScrollReset';
import { LoginScreen, RegisterScreen, useAuth } from './features/auth';
import { LibraryScreen } from './features/library';
import { productName } from './product';

export function App() {
  const { user, checking, checkError, retry } = useAuth();
  useScrollReset();
  if (checking || checkError) {
    return (
      <Box component="main" sx={{ minHeight: '100dvh', display: 'grid', placeContent: 'center', gridTemplateColumns: 'minmax(0, 420px)', justifyContent: 'center', p: 3 }}>
        <Stack spacing={3} alignItems="center" textAlign="center">
          <Typography component="p" variant="h2">{productName}</Typography>
          {checking ? (
            <Stack alignItems="center" role="status" aria-label="Loading your account" aria-busy="true" sx={{ width: 1 }}>
              <Skeleton width="60%" />
              <Skeleton width="40%" />
            </Stack>
          ) : (
            <>
              <Alert severity="error" sx={{ textAlign: 'left' }}>{checkError}</Alert>
              <Button variant="contained" onClick={retry}>Retry</Button>
            </>
          )}
        </Stack>
      </Box>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/library" replace /> : <LoginScreen />} />
      <Route path="/register" element={user ? <Navigate to="/library" replace /> : <RegisterScreen />} />
      <Route element={user ? <AppShell /> : <Navigate to="/login" replace />}>
        <Route path="/library" element={<LibraryScreen />} />
      </Route>
      <Route path="*" element={<Navigate to="/library" replace />} />
    </Routes>
  );
}
