import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';
import { useScrollReset } from './components/shell/useScrollReset';
import { LoginScreen, RegisterScreen, useAuth } from './features/auth';
import { LibraryScreen } from './features/library';
import { AccountScreen } from './features/preview/AccountScreen';
import { HistoryScreen, SessionDetailScreen, SessionEditScreen } from './features/preview/HistoryScreens';
import { RoutineDetailScreen, RoutineEditorScreen, RoutineListScreen } from './features/preview/RoutineScreens';
import { ActiveWorkoutScreen, WorkoutHomeScreen } from './features/preview/WorkoutScreens';
import { productName } from './product';
import { pageWidth } from './theme';

// The charts are large, so they load only when Stats is opened.
const StatsScreen = lazy(() => import('./features/preview/StatsScreen').then(({ StatsScreen }) => ({ default: StatsScreen })));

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
        <Route path="/workout" element={<WorkoutHomeScreen />} />
        <Route path="/workout/active" element={<ActiveWorkoutScreen />} />
        <Route path="/routines" element={<RoutineListScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="/stats" element={(
          <Suspense fallback={<Skeleton variant="rectangular" height={260} role="status" aria-label="Loading stats page" />}>
            <StatsScreen />
          </Suspense>
        )} />
        <Route path="/account" element={<AccountScreen />} />
        <Route element={<Box sx={{ maxWidth: pageWidth.detail }}><Outlet /></Box>}>
          <Route path="/routines/new" element={<RoutineEditorScreen />} />
          <Route path="/routines/:id" element={<RoutineDetailScreen />} />
          <Route path="/routines/:id/edit" element={<RoutineEditorScreen />} />
          <Route path="/history/:id" element={<SessionDetailScreen />} />
          <Route path="/history/:id/edit" element={<SessionEditScreen />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/library" replace />} />
    </Routes>
  );
}
