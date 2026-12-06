import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';
import { EmptyState } from './components/EmptyState';
import { PageHeader } from './components/PageHeader';
import { AppShell } from './components/shell/AppShell';
import { mainDestinations } from './components/shell/destinations';
import { AccountScreen } from './features/account';
import { LoginScreen, RegisterScreen, useAuth } from './features/auth';
import { HistoryScreen, SessionDetailScreen, SessionEditScreen } from './features/history';
import { LibraryScreen } from './features/library';
import { RoutineDetailScreen, RoutineEditorScreen, RoutineListScreen } from './features/routines';
import { WorkoutScreen } from './features/workout';

export function App() {
  const { user, checking, checkError, retry } = useAuth();
  if (checking || checkError) {
    return (
      <Box component="main" sx={{ p: 3, maxWidth: 520, mx: 'auto', mt: 6 }}>
        {checking ? (
          <Stack spacing={1} aria-label="Loading your account" aria-busy="true">
            <Skeleton width="55%" height={48} />
            <Skeleton height={40} />
            <Skeleton height={40} />
          </Stack>
        ) : (
          <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
            {checkError}
          </Alert>
        )}
      </Box>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginScreen />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterScreen />} />
      <Route element={user ? <AppShell /> : <Navigate to="/login" replace />}>
        {mainDestinations.filter(({ path }) => path !== '/routines' && path !== '/workout' && path !== '/history').map(({ path, title, message }) => (
          <Route
            key={path}
            path={path}
            element={path === '/library' ? <LibraryScreen /> : <><PageHeader title={title} /><EmptyState message={message} /></>}
          />
        ))}
        <Route path="/routines" element={<RoutineListScreen />} />
        <Route path="/routines/new" element={<RoutineEditorScreen />} />
        <Route path="/routines/:id" element={<RoutineDetailScreen />} />
        <Route path="/routines/:id/edit" element={<RoutineEditorScreen />} />
        <Route path="/" element={<WorkoutScreen />} />
        <Route path="/workout" element={<WorkoutScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="/history/:id" element={<SessionDetailScreen />} />
        <Route path="/history/:id/edit" element={<SessionEditScreen />} />
        <Route path="/account" element={<AccountScreen />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
