import { Button, Stack, TextField } from '@mui/material';
import type { FieldErrors } from '../../../api/client';
import { Sheet } from '../../../components/Sheet';
import { localToday, textLength } from '../../../utils/sessionInput';
import type { WorkoutActions } from '../useWorkoutActions';
import type { WorkoutDraft } from '../workoutDraft';

export function WorkoutDetailsSheet({ open, draft, fields, disabled, actions, onClose, onDiscard }: {
  open: boolean;
  draft: WorkoutDraft;
  fields: FieldErrors;
  disabled: boolean;
  actions: WorkoutActions;
  onClose: () => void;
  onDiscard: () => void;
}) {
  const noteLength = textLength(draft.notes.trim());
  return (
    <Sheet open={open} onClose={onClose} title="Workout details"
      onEntered={() => document.querySelector<HTMLElement>('[role="dialog"] [aria-invalid="true"]')?.focus()}>
      <Stack gap={2} sx={{ pt: 0.5 }}>
        <TextField label="Workout name" required disabled={disabled} value={draft.name} error={!!fields.name} helperText={fields.name}
          onChange={(event) => actions.editDetails('name', event.target.value)} />
        <TextField label="Workout date" type="date" required disabled={disabled} value={draft.sessionDate} error={!!fields.sessionDate} helperText={fields.sessionDate}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: localToday() } }}
          onChange={(event) => actions.editDetails('sessionDate', event.target.value)} />
        <TextField label="Notes (optional)" multiline minRows={3} disabled={disabled} value={draft.notes} error={!!fields.notes}
          helperText={[fields.notes, noteLength >= 900 ? `${noteLength} / 1000` : undefined].filter(Boolean).join(' ')}
          onChange={(event) => actions.editDetails('notes', event.target.value)} />
        <Button color="error" fullWidth disabled={disabled} onClick={onDiscard}>Discard workout</Button>
      </Stack>
    </Sheet>
  );
}
