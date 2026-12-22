import { useLayoutEffect, useRef, useState } from 'react';
import { Alert, Box, Button, ButtonBase, Skeleton, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../components/PageHeader';
import { paneQuery, surface } from '../../../theme';
import { plural } from '../../../utils/formatNumber';
import { useRoutineList } from '../../routines';
import { useRoutineDetails } from '../useRoutineDetails';
import type { WorkoutDraft } from '../workoutDraft';
import { RecentWorkouts } from './RecentWorkouts';
import { ResumeCard } from './ResumeCard';
import { RoutineStage } from './RoutineStage';
import { RoutineStrip } from './RoutineStrip';

export function HomeView({ draft, notice, onStartEmpty }: { draft: WorkoutDraft | null; notice?: string; onStartEmpty: () => void }) {
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  const { data: routines, error, retry } = useRoutineList();
  // Kept by id, so a reordered or refetched list cannot swap the selection.
  const [chosenId, setChosenId] = useState<number>();
  const at = Math.max(0, routines?.findIndex(({ id }) => id === chosenId) ?? 0);
  const list = useRef<HTMLDivElement>(null);
  // Phones peek at the neighbours, so those load too.
  const visible = routines?.slice(phone ? Math.max(0, at - 1) : at, at + (phone ? 2 : 1)).map(({ id }) => id) ?? [];
  const { details, retry: retryDetails } = useRoutineDetails(visible);
  const resuming = !!draft;

  // Scrolls only the list; scrollIntoView would move the page as well.
  useLayoutEffect(() => {
    const box = list.current;
    const item = box?.children[at] as HTMLElement | undefined;
    if (!box || !item) return;
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight;
  }, [phone, at, routines]);

  const header = (
    <>
      <PageHeader title="Workout" />
      {notice && <Alert severity="warning" sx={{ mt: 1.5 }}>{notice}</Alert>}
    </>
  );
  const empty = (
    <Button variant="outlined" fullWidth startIcon={<Plus />} onClick={onStartEmpty}>Start empty workout</Button>
  );
  const loadError = error && <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>{error}</Alert>;
  const loading = !routines && !error && (
    <Box role="status" aria-label="Loading routines" aria-busy="true" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <Skeleton variant="rectangular" sx={{ flex: 1, minHeight: 420 }} />
    </Box>
  );
  const none = routines?.length === 0 && (
    <Box sx={{ ...surface, p: phone ? 2 : 4, flex: 1 }}>
      <Typography variant="h2">No routines yet</Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 2, maxWidth: '60ch' }}>Create a routine to plan your exercises and target sets, or start an empty workout and add exercises as you go.</Typography>
      <Button component={Link} to="/routines/new" variant={resuming ? 'outlined' : 'contained'}>Create routine</Button>
    </Box>
  );

  if (phone) {
    return (
      <Box>
        <Box sx={{ px: 2, pt: 2 }}>
          {header}
          {draft && <Box sx={{ mt: 1.5 }}><ResumeCard draft={draft} /></Box>}
        </Box>
        {routines?.length ? (
          <RoutineStrip routines={routines} details={details} at={at} resuming={resuming} onMove={(index) => setChosenId(routines[index].id)} onRetry={retryDetails} />
        ) : (
          <Box sx={{ px: 2, mt: 1.5, mb: 2, display: 'flex', flexDirection: 'column' }}>{loadError || loading || none}</Box>
        )}
        <Box sx={{ px: 2, pt: 1, pb: 3, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
          {empty}
          <RecentWorkouts />
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gridTemplateRows: 'minmax(0, 1fr)' }}>
      <Box sx={{ p: 4, pr: 2, display: 'flex', flexDirection: 'column', minHeight: 0, [paneQuery]: { overflowY: 'auto' } }}>
        {header}
        <Box sx={{ mt: 3 }}>{draft && <Box sx={{ mb: 2 }}><ResumeCard draft={draft} /></Box>}</Box>
        {!!routines?.length && (
          // A long list scrolls by itself, keeping the buttons below it within reach.
          <Box ref={list} role="group" aria-label="Your routines" sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 0.5, mx: -1.5, flexShrink: 0, [paneQuery]: { maxHeight: 'max(15rem, 42vh)', overflowY: 'auto' } }}>
            {routines.map((routine, index) => (
              <ButtonBase key={routine.id} aria-pressed={index === at} aria-label={`${routine.name}, ${plural(routine.exerciseCount, 'exercise')}`} onClick={() => setChosenId(routine.id)}
                sx={{ display: 'block', flexShrink: 0, textAlign: 'left', px: 1.5, py: 1.25, borderRadius: 1, bgcolor: index === at ? 'background.raised' : 'transparent', '&:hover': { bgcolor: index === at ? 'background.raised' : 'background.paper' }, '&.Mui-focusVisible': { outlineOffset: -2 } }}>
                <Typography fontWeight={650} sx={{ overflowWrap: 'anywhere' }}>{routine.name}</Typography>
                <Typography variant="body2" color="text.secondary">{plural(routine.exerciseCount, 'exercise')}</Typography>
              </ButtonBase>
            ))}
          </Box>
        )}
        <Box sx={{ my: 3 }}>{empty}</Box>
        <RecentWorkouts />
      </Box>
      <Box sx={{ p: 2, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        {routines?.length ? (
          <RoutineStage key={routines[at].id} routine={routines[at]} details={details[routines[at].id]} resuming={resuming} onRetry={() => retryDetails(routines[at].id)} />
        ) : loadError || loading || none}
      </Box>
    </Box>
  );
}
