import { useEffect, useRef, useState } from 'react';
import { Box, Button, ButtonBase, Dialog, IconButton, Stack, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { visuallyHidden } from '@mui/utils';
import { SkipForward, X } from 'lucide-react';
import { allDone } from '../restStatus';
import { useRestAnnouncement } from '../useRestAnnouncement';
import { useRestSeconds } from '../useRestSeconds';
import { focusKey } from '../useWorkoutActions';
import { formatClock, maxRestSeconds, type RestTimer } from '../workoutDraft';
import { Meter } from './Meter';

// Lime on lime would hide the focus ring.
const ringOnLime = { '&.Mui-focusVisible': { outlineColor: 'primary.contrastText' } };
const adjustButton = { minWidth: 52, px: 1, fontWeight: 700 };
const onDoneButton = { bgcolor: 'primary.contrastText', color: 'text.primary', '&:hover': { bgcolor: 'background.default' }, ...ringOnLime };

/** The running rest, in place of the dock button. At zero it holds until acknowledged. */
export function RestBar({ timer, next, fallbackTotal, disabled, onAdjust, onStop }: {
  timer: RestTimer;
  /** What to do when the rest ends. */
  next: string;
  fallbackTotal: number;
  disabled: boolean;
  onAdjust: (seconds: number) => void;
  onStop: () => void;
}) {
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  const [fullScreen, setFullScreen] = useState(false);
  const seconds = useRestSeconds(timer.endAt);
  const announcement = useRestAnnouncement(timer.endAt);
  const done = seconds === 0;
  const fraction = Math.min(1, Math.max(0, (timer.endAt - Date.now()) / 1000 / Math.max(timer.total ?? fallbackTotal, seconds, 1)));
  const bar = useRef<HTMLElement>(null);
  const focused = useRef<Element | null>(null);
  // Skip and the digits disappear when the rest ends; focus that was on them moves to "Got it".
  useEffect(() => {
    if (done && focused.current && !focused.current.isConnected && document.activeElement === document.body) {
      bar.current?.querySelector<HTMLElement>('[data-focus]')?.focus();
    }
  }, [done]);
  const alert = <Box component="span" role="alert" sx={visuallyHidden}>{announcement}</Box>;
  const stop = () => { setFullScreen(false); onStop(); };
  const more = seconds >= maxRestSeconds;

  return (
    <Box component="aside" ref={bar} aria-label="Rest timer" onFocus={(event) => { focused.current = event.target; }} sx={{ position: 'relative', bgcolor: done ? 'primary.main' : 'background.raised', color: done ? 'primary.contrastText' : 'text.primary', transition: 'background-color 240ms' }}>
      {!fullScreen && alert}
      {!done && <Meter value={fraction} linear />}
      <Stack direction="row" alignItems="center" justifyContent="flex-end" flexWrap="wrap" gap={{ xs: 0.5, sm: 1 }} sx={{ px: { xs: 1.5, md: 2 }, py: 1, rowGap: 0, minHeight: 72, maxWidth: 1120, mx: 'auto', '@media (max-height: 500px)': { minHeight: 0, py: 0.5 } }}>
        {done ? (
          <>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography fontWeight={750} fontSize="1.25rem" lineHeight={1.2}>Rest done</Typography>
              <Typography variant="body2" fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>{next}</Typography>
            </Box>
            <Button data-focus={focusKey.rest} disabled={disabled} onClick={onStop} sx={{ ...onDoneButton, px: 3, minHeight: 48, flexShrink: 0 }}>Got it</Button>
          </>
        ) : (
          <>
            <ButtonBase data-focus={focusKey.rest} onClick={() => setFullScreen(true)} aria-label={`${seconds} seconds of rest left. Open full screen`}
              sx={{ borderRadius: 1, pr: { sm: 1 }, gap: 2, flex: '1 0 auto', minHeight: 44, justifyContent: 'flex-start', textAlign: 'left' }}>
              <Typography component="span" sx={{ fontSize: 'min(2.5rem, 11vw)', fontWeight: 750, letterSpacing: '-0.04em', lineHeight: 1 }}>{formatClock(seconds)}</Typography>
              {!phone && (
                <Box component="span" sx={{ width: 0, flex: 1, minWidth: '8rem' }}>
                  <Typography component="span" variant="caption" color="text.secondary" sx={{ display: 'block' }}>Up next</Typography>
                  <Typography component="span" variant="body2" fontWeight={600} noWrap sx={{ display: 'block' }}>{next}</Typography>
                </Box>
              )}
            </ButtonBase>
            <Button color="inherit" sx={adjustButton} disabled={disabled} aria-label="15 seconds less" onClick={() => onAdjust(-15)}>−15s</Button>
            <Button color="inherit" sx={adjustButton} disabled={disabled || more} aria-label="15 seconds more" onClick={() => onAdjust(15)}>+15s</Button>
            <Button variant="outlined" disabled={disabled} sx={{ px: 1.75, minWidth: 0 }} onClick={onStop}>Skip</Button>
            {phone && (
              <Typography variant="body2" color="text.secondary" noWrap sx={{ width: 1, mb: -0.5 }}>{next === allDone ? next : `Up next: ${next}`}</Typography>
            )}
          </>
        )}
      </Stack>

      <Dialog fullScreen open={fullScreen} onClose={() => setFullScreen(false)}
        slotProps={{ paper: { 'aria-label': 'Rest timer', sx: { borderRadius: 0, border: 0, bgcolor: done ? 'primary.main' : 'background.default', color: done ? 'primary.contrastText' : 'text.primary', transition: 'background-color 240ms' } } as object }}>
        {fullScreen && alert}
        <Stack sx={{ flex: 1, p: 3, alignItems: 'center', justifyContent: 'space-between', gap: 2, textAlign: 'center', '@media (max-height: 500px)': { py: 1.5, gap: 1 } }}>
          <Stack direction="row" justifyContent="flex-end" sx={{ width: 1 }}>
            <IconButton aria-label="Close full screen timer" onClick={() => setFullScreen(false)}
              sx={{ width: 48, height: 48, color: 'inherit', '&:hover': { bgcolor: 'transparent' }, ...(done && ringOnLime), '& .lucide': { width: 28, height: 28 } }}><X /></IconButton>
          </Stack>
          <Box sx={{ width: 1, maxWidth: 720 }}>
            <Typography component="h2" sx={{ fontWeight: 750, letterSpacing: '-0.05em', lineHeight: 1, fontSize: done ? 'clamp(3.5rem, min(18vw, 30vh), 9rem)' : `clamp(4rem, min(${seconds >= 600 ? 27 : 34}vw, 40vh), 17rem)`, '@media (max-height: 500px)': { fontSize: done ? '3.5rem' : '6rem' } }}>
              {done ? 'Rest done' : formatClock(seconds)}
            </Typography>
            {!done && <Box sx={{ my: 4, '@media (max-height: 500px)': { my: 1 } }}><Meter value={fraction} height={8} linear /></Box>}
            <Typography color={done ? 'inherit' : 'text.secondary'} sx={{ mt: 2, '@media (max-height: 500px)': { mt: 0.5 } }}>Up next</Typography>
            <Typography sx={{ fontSize: '1.25rem', fontWeight: 600 }}>{next}</Typography>
          </Box>
          {done ? (
            <Button size="large" fullWidth disabled={disabled} onClick={stop} sx={{ ...onDoneButton, maxWidth: 480, minHeight: 64, flexShrink: 0, fontSize: '1.125rem' }}>Got it</Button>
          ) : (
            <Stack direction="row" gap={1} sx={{ width: 1, maxWidth: 480, flexShrink: 0, '& > *': { flex: 1, minHeight: 64, fontSize: '1.125rem' } }}>
              <Button color="inherit" variant="contained" disabled={disabled} onClick={() => onAdjust(-15)}>−15s</Button>
              <Button color="inherit" variant="contained" disabled={disabled || more} onClick={() => onAdjust(15)}>+15s</Button>
              <Button variant="outlined" disabled={disabled} startIcon={<SkipForward />} onClick={stop}>Skip</Button>
            </Stack>
          )}
        </Stack>
      </Dialog>
    </Box>
  );
}
