import { Button, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { laneYellow, mobileNavClearance } from '../../../theme';
import { clampRestSeconds, maxRestSeconds, type RestTimer } from '../workoutDraft';

function remaining(endAt: number) {
  return clampRestSeconds(Math.ceil((endAt - Date.now()) / 1000));
}

export function RestBoard({ timer, disabled, onAdjust, onStop }: {
  timer: RestTimer;
  disabled: boolean;
  onAdjust: (seconds: number) => void;
  onStop: () => void;
}) {
  const notify = useSnackbar();
  const [reading, setReading] = useState(() => ({ endAt: timer.endAt, seconds: remaining(timer.endAt) }));
  const announced = useRef<number>();
  const seconds = reading.endAt === timer.endAt ? reading.seconds : remaining(timer.endAt);

  useEffect(() => {
    let timeout: number;
    function tick() {
      window.clearTimeout(timeout);
      const milliseconds = timer.endAt - Date.now();
      const seconds = clampRestSeconds(Math.ceil(milliseconds / 1000));
      setReading({ endAt: timer.endAt, seconds });
      if (seconds > 0) {
        timeout = window.setTimeout(tick, milliseconds % 1000 || 1000);
      } else if (announced.current !== timer.endAt) {
        announced.current = timer.endAt;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(150);
        notify('Rest over — start your next set', 'info');
      }
    }
    timeout = window.setTimeout(tick, 0);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [notify, timer.endAt]);

  const done = seconds === 0;
  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <Paper component="aside" aria-label="Rest timer" elevation={0} sx={{
      position: 'sticky', bottom: { xs: mobileNavClearance, md: 0 }, zIndex: 2,
      bgcolor: done ? 'text.primary' : laneYellow, color: done ? laneYellow : 'text.primary',
      border: 1, borderColor: 'text.primary', p: { xs: 1.5, sm: 2 }, textAlign: 'center',
      '@media (prefers-reduced-motion: reduce)': { '& .MuiButton-root': { transition: 'none' } },
    }}>
      <Stack spacing={1}>
        <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{done ? 'REST DONE' : timer.exerciseName}</Typography>
        <Typography component="p" role="timer" aria-label={done ? 'Rest done' : `${seconds} seconds remaining`}
          sx={{ fontSize: { xs: 'clamp(4.5rem, 22vw, 6rem)', sm: '6rem' }, fontWeight: 750, lineHeight: 1 }}>
          {time}
        </Typography>
        {done ? (
          <Button color="inherit" variant="outlined" disableRipple disabled={disabled} onClick={onStop} fullWidth>Got it</Button>
        ) : (
          <Stack direction="row" spacing={0.5} sx={{ '& > *': { flex: 1 } }}>
            <Button color="inherit" variant="outlined" disableRipple disabled={disabled} onClick={() => onAdjust(-15)}>−15 s</Button>
            <Button color="inherit" variant="outlined" disableRipple disabled={disabled || seconds >= maxRestSeconds} onClick={() => onAdjust(15)}>+15 s</Button>
            <Button color="inherit" disableRipple disabled={disabled} onClick={onStop}>Skip</Button>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
