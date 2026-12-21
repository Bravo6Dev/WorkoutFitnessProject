import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useEffect, useState } from 'react';
import { dockHeight } from '../../../theme';
import { useRestAnnouncement } from '../useRestAnnouncement';
import { formatClock, maxRestSeconds, restSecondsLeft, type RestTimer } from '../workoutDraft';

export function RestBoard({ timer, disabled, onAdjust, onStop }: {
  timer: RestTimer;
  disabled: boolean;
  onAdjust: (seconds: number) => void;
  onStop: () => void;
}) {
  const [reading, setReading] = useState(() => ({ endAt: timer.endAt, seconds: restSecondsLeft(timer.endAt) }));
  const announcement = useRestAnnouncement(timer.endAt);
  const seconds = reading.endAt === timer.endAt ? reading.seconds : restSecondsLeft(timer.endAt);

  useEffect(() => {
    let timeout: number;
    function tick() {
      window.clearTimeout(timeout);
      const milliseconds = timer.endAt - Date.now();
      const seconds = restSecondsLeft(timer.endAt);
      setReading({ endAt: timer.endAt, seconds });
      if (seconds > 0) {
        timeout = window.setTimeout(tick, milliseconds % 1000 || 1000);
      }
    }
    timeout = window.setTimeout(tick, 0);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [timer.endAt]);

  const done = seconds === 0;
  return (
    <Paper component="aside" aria-label="Rest timer" elevation={0} sx={{
      position: 'sticky', bottom: `calc(${dockHeight} + 8px)`, zIndex: 2,
      bgcolor: done ? 'primary.main' : 'background.raised', color: done ? 'primary.contrastText' : 'text.primary',
      transition: 'background-color 240ms', borderRadius: '16px', p: { xs: 1.5, sm: 2 }, textAlign: 'center',
    }}>
      <Box component="span" role="status" sx={visuallyHidden}>{announcement}</Box>
      <Stack spacing={1}>
        <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{done ? 'Rest done. Start your next set.' : timer.exerciseName}</Typography>
        <Typography component="p" role="timer" aria-label={done ? 'Rest done' : `${seconds} seconds remaining`}
          sx={{ fontSize: { xs: 'clamp(4.5rem, 22vw, 6rem)', sm: '6rem' }, fontWeight: 750, lineHeight: 1 }}>
          {formatClock(seconds)}
        </Typography>
        {done ? (
          <Button color="inherit" variant="outlined" disabled={disabled} onClick={onStop} fullWidth>Got it</Button>
        ) : (
          <Stack direction="row" spacing={0.5} sx={{ '& > *': { flex: 1 } }}>
            <Button color="inherit" variant="outlined" disabled={disabled} onClick={() => onAdjust(-15)}>−15 s</Button>
            <Button color="inherit" variant="outlined" disabled={disabled || seconds >= maxRestSeconds} onClick={() => onAdjust(15)}>+15 s</Button>
            <Button color="inherit" disabled={disabled} onClick={onStop}>Skip</Button>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
