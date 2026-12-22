import { Alert, Box, Button, Skeleton, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { getRoutine } from '../../../api/routines';
import type { Session } from '../../../api/sessions';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { PageHeader } from '../../../components/PageHeader';
import { pageWidth } from '../../../theme';
import { useAuth } from '../../auth';
import { HomeView } from '../components/HomeView';
import { SavedSummary } from '../components/SavedSummary';
import { WorkoutEditor } from '../components/WorkoutEditor';
import { clearSavedDraft, draftKey, replaceDraft, useDraft } from '../draftStore';
import { newDraft, type WorkoutDraft } from '../workoutDraft';

const storageWarning = 'Browser storage is unavailable. Workout changes may not survive a refresh.';

export function WorkoutScreen() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const routineId = params.get('routineId');
  return user && <WorkoutRoute key={`${user.id}:${routineId ?? ''}`} storageKey={draftKey(user.id)} routineId={routineId} />;
}

function WorkoutRoute({ storageKey, routineId }: { storageKey: string; routineId: string | null }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const notify = useSnackbar();
  const { draft, storageError } = useDraft(storageKey);
  const [allowRoutine, setAllowRoutine] = useState(() => !draft);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [routineError, setRoutineError] = useState('');
  const [started, setStarted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState<Session | null>(null);

  useEffect(() => {
    if (!routineId || !allowRoutine) return;
    const controller = new AbortController();
    void getRoutine(routineId, controller.signal).then((routine) => {
      if (controller.signal.aborted) return;
      replaceDraft(storageKey, newDraft(routine));
      setStarted(true);
      navigate('/workout', { replace: true });
    }, (error: unknown) => {
      if (!controller.signal.aborted) setRoutineError(error instanceof ApiError ? error.message : 'Could not load the routine. Try again.');
    });
    return () => controller.abort();
  }, [allowRoutine, attempt, navigate, routineId, storageKey]);

  function startEmpty() {
    setConfirmEmpty(false);
    replaceDraft(storageKey, newDraft());
    navigate('/workout');
  }

  function finished(submitted: WorkoutDraft, session: Session) {
    clearSavedDraft(storageKey, submitted);
    // Left the screen while saving: say so instead of covering another page with the summary.
    if (window.location.pathname === '/' || window.location.pathname === '/workout') setSaved(session);
    else notify('Workout saved');
  }

  function discard() {
    replaceDraft(storageKey, null);
    navigate('/', { replace: true, state: { focusHeading: true } });
  }

  const notice = storageError ? storageWarning : undefined;
  const loadingRoutine = !!routineId && allowRoutine && !started;
  const home = pathname === '/' || !draft;
  const confirmStart = confirmEmpty || (!!routineId && !allowRoutine && !!draft);
  return (
    <>
      {loadingRoutine ? (
        <Stack spacing={2} sx={{ maxWidth: pageWidth.detail, px: { xs: 2, sm: 3, md: 5 }, pt: { xs: 1.5, md: 4 }, pb: 4 }}>
          <PageHeader title="Start workout" />
          {routineError ? <Alert severity="error" action={<Button color="inherit" onClick={() => { setRoutineError(''); setAttempt((value) => value + 1); }}>Retry</Button>}>{routineError}</Alert>
            : <Box role="status" aria-busy="true" aria-label="Loading routine"><Skeleton height={56} /><Skeleton height={100} /></Box>}
          <BackLink to="/">Back to Workout</BackLink>
        </Stack>
      ) : home ? <HomeView draft={draft} notice={notice} onStartEmpty={() => { if (draft) setConfirmEmpty(true); else startEmpty(); }} />
        : <WorkoutEditor storageKey={storageKey} draft={draft} notice={notice} onSaved={finished} onDiscard={discard} />}
      <ConfirmDialog open={confirmStart} title="Resume your workout?" description="You have a workout in progress. Resume it or discard it to start a new one."
        cancelLabel="Resume workout" confirmLabel="Discard and start new"
        onCancel={() => { setConfirmEmpty(false); navigate('/workout', { replace: !!routineId }); }}
        onConfirm={() => { if (routineId) setAllowRoutine(true); else startEmpty(); }} />
      <SavedSummary session={saved} onDone={() => { setSaved(null); navigate('/', { replace: true, state: { focusHeading: true } }); }} />
    </>
  );
}
