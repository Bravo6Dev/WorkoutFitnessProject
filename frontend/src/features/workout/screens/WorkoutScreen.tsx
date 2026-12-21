import { Alert, Button, Skeleton, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../../api/client';
import { getRoutine } from '../../../api/routines';
import { BackLink } from '../../../components/BackLink';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { PageHeader } from '../../../components/PageHeader';
import { pageWidth } from '../../../theme';
import { useAuth } from '../../auth';
import { WorkoutEditor } from '../components/WorkoutEditor';
import { WorkoutHome } from '../components/WorkoutHome';
import { draftKey, newDraft, readDraft, type WorkoutDraft } from '../workoutDraft';

export function WorkoutScreen() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const routineId = params.get('routineId');
  return user && <WorkoutRoute key={`${user.id}:${routineId ?? ''}`} storageKey={draftKey(user.id)} routineId={routineId} />;
}

function WorkoutRoute({ storageKey, routineId }: { storageKey: string; routineId: string | null }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => readDraft(storageKey));
  const [allowRoutine, setAllowRoutine] = useState(() => !draft);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [routineError, setRoutineError] = useState('');
  const [routineReady, setRoutineReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!routineId || !allowRoutine) return;
    const controller = new AbortController();
    void getRoutine(routineId, controller.signal).then((routine) => {
      if (controller.signal.aborted) return;
      const next = newDraft(routine);
      setDraft(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        setStorageError(true);
        setRoutineReady(true);
        return;
      }
      navigate('/workout', { replace: true });
    }, (error: unknown) => {
      if (!controller.signal.aborted) setRoutineError(error instanceof ApiError ? error.message : 'Could not load the routine. Try again.');
    });
    return () => controller.abort();
  }, [allowRoutine, attempt, navigate, routineId, storageKey]);

  function changeDraft(next: WorkoutDraft | null) {
    setDraft(next);
    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  function clearSaved(saved: WorkoutDraft) {
    try {
      if (localStorage.getItem(storageKey) === JSON.stringify(saved)) localStorage.removeItem(storageKey);
    } catch {
      setStorageError(true);
    }
    setDraft(null);
  }

  function startEmpty() {
    setConfirmEmpty(false);
    changeDraft(newDraft());
    navigate('/workout');
  }

  const home = pathname === '/' || !draft;
  const confirmStart = confirmEmpty || (!!routineId && !allowRoutine && !!draft);
  return (
    <Stack spacing={2} sx={{ maxWidth: home && !routineId ? undefined : pageWidth.detail }}>
      {storageError && <Alert severity="warning">Browser storage is unavailable. Workout changes may not survive a refresh.</Alert>}
      {routineId && allowRoutine && !routineReady ? (
        <Stack spacing={2}>
          <PageHeader title="Start workout" />
          {routineError ? <Alert severity="error" action={<Button color="inherit" onClick={() => { setRoutineError(''); setAttempt((value) => value + 1); }}>Retry</Button>}>{routineError}</Alert>
            : <Stack role="status" aria-busy="true" aria-label="Loading routine"><Skeleton height={56} /><Skeleton height={100} /></Stack>}
          <BackLink to="/">Back to Workout</BackLink>
        </Stack>
      ) : home ? <WorkoutHome draft={draft} onStart={() => { if (draft) setConfirmEmpty(true); else startEmpty(); }} />
        : <WorkoutEditor draft={draft} onChange={changeDraft} onSaved={clearSaved} />}
      <ConfirmDialog open={confirmStart} title="Resume your workout?" description="You have a workout in progress. Resume it or discard it to start a new one."
        cancelLabel="Resume workout" confirmLabel="Discard and start new"
        onCancel={() => { setConfirmEmpty(false); navigate('/workout', { replace: !!routineId }); }}
        onConfirm={() => { if (routineId) setAllowRoutine(true); else startEmpty(); }} />
    </Stack>
  );
}
