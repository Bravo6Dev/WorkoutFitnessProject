import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { Ellipsis, Timer, Trash2 } from 'lucide-react';
import { Sheet } from '../../../components/Sheet';
import { clampRestSeconds, formatClock, restError } from '../workoutDraft';

const presets = [0, 30, 60, 90, 120, 150, 180, 300];

/** Rest duration and removal for one exercise. */
export function ExerciseOptions({ name, restSeconds, disabled, onRest, onDetails, onRemove }: {
  name: string;
  restSeconds: string;
  disabled: boolean;
  onRest: (value: string) => void;
  onDetails: () => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const error = restError(restSeconds);
  const summary = error ? 'Check rest' : Number(restSeconds) ? formatClock(Number(restSeconds)) : 'Off';
  const then = (action: () => void) => { setOpen(false); action(); };

  return (
    <>
      <Button size="small" color="inherit" disabled={disabled} onClick={() => setOpen(true)} startIcon={<Timer />} endIcon={<Ellipsis />}
        aria-label={`${error ? 'Rest duration needs checking' : `Rest ${summary}`}. Options for ${name}`}
        sx={{ color: error ? 'error.main' : 'text.secondary', px: 1, flexShrink: 0, '&:hover': { color: 'text.primary', bgcolor: 'background.raised' } }}>
        {summary}
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title={name}>
        <Typography variant="h3" sx={{ mb: 1 }}>Rest after each set</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(4.5rem, 1fr))', gap: 1 }}>
          {presets.map((seconds) => (
            <Button key={seconds} variant="contained" color={restSeconds === String(seconds) ? 'primary' : 'inherit'}
              aria-pressed={restSeconds === String(seconds)} onClick={() => onRest(String(seconds))}>
              {seconds ? formatClock(seconds) : 'Off'}
            </Button>
          ))}
        </Box>
        <TextField size="small" fullWidth label="Custom rest in seconds (0 to 600)" value={restSeconds} error={!!error} helperText={error} sx={{ mt: 2 }}
          slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          onChange={(event) => {
            const value = event.target.value;
            if (value === '') onRest('');
            else if (/^-?\d+$/.test(value)) onRest(String(clampRestSeconds(Number(value))));
          }} />
        <Stack sx={{ mt: 2, gap: 1 }}>
          <Button color="inherit" variant="contained" onClick={() => then(onDetails)}>Exercise details</Button>
          <Button color="error" startIcon={<Trash2 />} onClick={() => then(onRemove)}>Remove from workout</Button>
        </Stack>
      </Sheet>
    </>
  );
}
