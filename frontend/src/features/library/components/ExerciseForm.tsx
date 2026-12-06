import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useId } from 'react';
import { saveExercise, type Exercise } from '../../../api/exercises';
import type { MuscleGroup } from '../../../api/muscleGroups';
import { useApiForm } from '../../../components/forms/useApiForm';

interface Props {
  exercise: Exercise | null;
  groups: MuscleGroup[];
  onCancel: () => void;
  onSaved: () => void;
}

export function ExerciseForm({ exercise, groups, onCancel, onSaved }: Props) {
  const titleId = useId();
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));
  const form = useApiForm({
    name: exercise?.name ?? '',
    muscleGroupId: exercise ? String(exercise.muscleGroup.id) : '',
    description: exercise?.description ?? '',
  });
  const description = form.field('description');

  return (
    <Dialog open fullScreen={fullScreen} fullWidth maxWidth="sm" aria-labelledby={titleId} onClose={form.pending ? undefined : onCancel}>
      <form noValidate onSubmit={(event) => void form.submit(event, () => ({}), async (values) => {
        await saveExercise({
          name: values.name,
          muscleGroupId: Number(values.muscleGroupId),
          description: values.description,
        }, exercise?.id);
        onSaved();
      })}>
        <DialogTitle id={titleId}>{exercise ? 'Edit exercise' : 'Add exercise'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {form.message && <Alert severity="error">{form.message}</Alert>}
            <TextField {...form.field('name', '2 to 100 characters')} autoFocus required label="Name" />
            <TextField {...form.field('muscleGroupId')} required select label="Muscle group">
              {groups.map((group) => <MenuItem key={group.id} value={String(group.id)}>{group.name}</MenuItem>)}
            </TextField>
            <TextField
              {...description}
              label="Description (optional)"
              multiline
              minRows={3}
              maxRows={6}
              helperText={
                <>
                  {description.helperText}
                  {description.helperText && <br />}
                  {Array.from(form.values.description.trim()).length} / 500 characters
                </>
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={form.pending} onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant="contained" loading={form.pending}>Save exercise</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
