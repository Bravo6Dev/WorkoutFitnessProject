import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { laneYellow } from '../../../theme';
import type { RestTimer } from '../workoutDraft';

function remaining(endAt: number) {
  return Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
}

export function RestBoard({ timer, disabled, onAdjust, onStop }: {
  timer: RestTimer;
  disabled: boolean;
  onAdjust: (seconds: number) => void;
  onStop: () => void;
}) {
  const [reading, setReading] = useState(() => ({ endAt: timer.endAt, seconds: remaining(timer.endAt) }));
  const announced = useRef<number>();
  const seconds = reading.endAt === timer.endAt ? reading.seconds : remaining(timer.endAt);

  useEffect(() => {
    let timeout: number;
    function tick() {
      window.clearTimeout(timeout);
      const seconds = remaining(timer.endAt);
      setReading({ endAt: timer.endAt, seconds });
      if (seconds > 0) {
        timeout = window.setTimeout(tick, Math.max(1, timer.endAt - Date.now() - (seconds - 1) * 1000));
      } else if (announced.current !== timer.endAt) {
        announced.current = timer.endAt;
        navigator.vibrate?.(150);
      }
    }
    timeout = window.setTimeout(tick, 0);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [timer.endAt]);

  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <Paper component="aside" aria-label="Rest timer" elevation={0} sx={{
      position: 'sticky', bottom: { xs: 'calc(57px + env(safe-area-inset-bottom))', md: 0 }, zIndex: 2,
      bgcolor: laneYellow, color: 'text.primary', border: 1, borderColor: 'text.primary', p: { xs: 1.5, sm: 2 },
      '@media (prefers-reduced-motion: reduce)': { '& .MuiButton-root': { transition: 'none' } },
    }}>
      <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1}>
        <Stack>
          <Typography variant="body2" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{timer.exerciseName}</Typography>
          <Typography component="p" role="timer" aria-label={seconds === 0 ? 'Rest done' : `${seconds} seconds remaining`} sx={{ fontSize: { xs: '2.5rem', sm: '3.5rem' }, fontWeight: 750, lineHeight: 1 }}>
            {time}
          </Typography>
        </Stack>
        {seconds > 0 ? (
          <Stack direction="row" spacing={0.5}>
            <Button color="inherit" variant="outlined" disableRipple disabled={disabled} onClick={() => onAdjust(-15)}>âˆ’15 s</Button>
            <Button color="inherit" variant="outlined" disableRipple disabled={disabled} onClick={() => onAdjust(15)}>+15 s</Button>
            <Button color="inherit" disableRipple disabled={disabled} onClick={onStop}>Skip</Button>
          </Stack>
        ) : <Button color="inherit" variant="outlined" disableRipple disabled={disabled} onClick={onStop}>Got it</Button>}
      </Stack>
      {seconds === 0 && <Alert severity="info" sx={{ mt: 1 }}><strong>Rest done.</strong> Rest is over â€” next set</Alert>}
    </Paper>
  );
}
