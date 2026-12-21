import { Box, ButtonBase, Typography } from '@mui/material';
import { Dumbbell } from 'lucide-react';
import { visuallyHidden } from '@mui/utils';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { resumeBarHeight } from '../../../theme';
import { useRestAnnouncement } from '../useRestAnnouncement';
import { formatClock, readDraft, restSecondsLeft, type WorkoutDraft } from '../workoutDraft';

function status({ timer, exercises }: WorkoutDraft) {
  if (timer) {
    const seconds = restSecondsLeft(timer.endAt);
    return seconds > 0 ? `Resting, ${formatClock(seconds)} left` : 'Rest done';
  }
  const sets = exercises.flatMap((exercise) => exercise.sets);
  return `${sets.filter(({ done }) => done).length} of ${sets.length} ${sets.length === 1 ? 'set' : 'sets'} done`;
}

/** Keeps the way back to a running workout, and its rest countdown, in reach on every other tab. */
export function ResumeBar({ storageKey }: { storageKey: string }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const draft = readDraft(storageKey);
  const announcement = useRestAnnouncement(draft?.timer?.endAt);
  if (!draft) return null;
  const restDone = !!draft.timer && restSecondsLeft(draft.timer.endAt) === 0;
  const accent = restDone ? 'inherit' : 'primary.main';
  return (
    <>
      <Box component="span" role="status" sx={visuallyHidden}>{announcement}</Box>
      <ButtonBase component={Link} to="/workout" sx={{
        width: 1, height: resumeBarHeight, px: { xs: 2, md: 5 }, gap: 1.5, justifyContent: 'flex-start', textAlign: 'left',
        bgcolor: restDone ? 'primary.main' : 'background.raised', color: restDone ? 'primary.contrastText' : 'text.primary',
        borderTop: 1, borderColor: 'divider',
        // A lime ring would vanish on the lime bar.
        '&.Mui-focusVisible': { outlineOffset: -3, ...(restDone && { outlineColor: 'primary.contrastText' }) },
      }}>
        <Box component="span" sx={{ display: 'flex', color: accent }}><Dumbbell aria-hidden /></Box>
        <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="span" variant="body2" noWrap sx={{ display: 'block', fontWeight: 650 }}>Workout in progress: {draft.name || 'Workout'}</Typography>
          <Typography component="span" variant="caption" color={restDone ? 'inherit' : 'text.secondary'} noWrap sx={{ display: 'block' }}>{status(draft)}</Typography>
        </Box>
        <Box component="span" sx={{ color: accent, typography: 'button' }}>Resume</Box>
      </ButtonBase>
    </>
  );
}
