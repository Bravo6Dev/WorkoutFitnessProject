import { Plus } from 'lucide-react';
import { Alert, Box, Button, MenuItem, Skeleton, Stack, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { ApiError } from '../../../api/client';
import { deleteExercise, type Exercise } from '../../../api/exercises';
import { listMuscleGroups, type MuscleGroup } from '../../../api/muscleGroups';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { PageHeader } from '../../../components/PageHeader';
import { ExerciseForm } from '../components/ExerciseForm';
import { ExerciseResults } from '../components/ExerciseResults';
import { ExerciseTable } from '../components/ExerciseTable';
import { useExerciseSearch } from '../hooks/useExerciseSearch';

export function LibraryScreen() {
  const notify = useSnackbar();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const state = useExerciseSearch(search, filter ? Number(filter) : undefined);
  const [groups, setGroups] = useState<MuscleGroup[] | null>(null);
  const [groupError, setGroupError] = useState('');
  const [groupRevision, setGroupRevision] = useState(0);
  const [editing, setEditing] = useState<Exercise | null | undefined>();
  const [deleting, setDeleting] = useState<Exercise | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<{ message: string; routines: string[] } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    listMuscleGroups(controller.signal).then(
      (items) => {
        if (!controller.signal.aborted) setGroups(items);
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setGroupError(error instanceof ApiError ? error.message : 'Could not load muscle groups.');
        }
      },
    );
    return () => controller.abort();
  }, [groupRevision]);

  async function confirmDelete() {
    if (!deleting || deletePending) return;
    setDeletePending(true);
    setDeleteError(null);
    try {
      const { mode } = await deleteExercise(deleting.id);
      setDeleting(null);
      state.refresh();
      notify(mode === 'hard'
        ? 'Exercise permanently removed'
        : 'Exercise hidden from the library and kept in workout history');
    } catch (error) {
      setDeleteError(error instanceof ApiError
        ? { message: error.message, routines: error.status === 409 ? error.details.routines ?? [] : [] }
        : { message: 'Could not delete the exercise. Please try again.', routines: [] });
    } finally {
      setDeletePending(false);
    }
  }

  const items = state.results && 'items' in state.results ? state.results.items : [];
  return (
    <Stack spacing={2.5}>
      <PageHeader title="Exercise library" />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
        <TextField id="library-search" type="search" label="Search exercises" value={search} onChange={(event) => setSearch(event.target.value)} sx={{ flex: 1 }} />
        {groups || groupError ? (
          <TextField id="library-group" select label="Muscle group" value={filter} disabled={!groups} onChange={(event) => setFilter(event.target.value)} sx={{ minWidth: { sm: 160 } }}>
            <MenuItem value="">All muscle groups</MenuItem>
            {groups?.map((group) => <MenuItem key={group.id} value={String(group.id)}>{group.name}</MenuItem>)}
          </TextField>
        ) : <Skeleton variant="rounded" height={56} sx={{ minWidth: { sm: 160 } }} role="status" aria-label="Loading muscle groups" />}
        <Button variant="contained" startIcon={<Plus />} disabled={!groups?.length} onClick={() => setEditing(null)}>Add exercise</Button>
      </Stack>
      {groupError && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => {
          setGroupError('');
          setGroupRevision((value) => value + 1);
        }}>Retry</Button>}>
          Muscle groups could not be loaded. {groupError}
        </Alert>
      )}
      <ExerciseResults {...state} emptyMessage={search.trim() || filter
        ? 'No exercises match. Try a different search or muscle group.'
        : 'Your exercise library is empty. Add an exercise to get started.'}>
        {items.length > 0 ? (
          <ExerciseTable items={items} canEdit={Boolean(groups?.length)} onEdit={setEditing} onDelete={(exercise) => {
            setDeleteError(null);
            setDeleting(exercise);
          }} />
        ) : null}
      </ExerciseResults>
      {editing !== undefined && groups && (
        <ExerciseForm exercise={editing} groups={groups} onCancel={() => setEditing(undefined)} onSaved={() => {
          setEditing(undefined);
          state.refresh();
          notify(editing ? 'Exercise updated' : 'Exercise added');
        }} />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={deleting ? `Delete ${deleting.name}?` : 'Delete exercise?'}
        description="Exercises used in a routine must be removed from the routine first. If this exercise appears in workout history, it will be hidden from the library and kept in those workouts. Otherwise, it will be permanently removed."
        confirmLabel="Delete exercise"
        pending={deletePending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      >
        {deleteError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {deleteError.message}
            {deleteError.routines.length > 0 && (
              <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2.5, overflowWrap: 'anywhere' }}>
                {deleteError.routines.map((name, index) => <li key={index}>{name}</li>)}
              </Box>
            )}
          </Alert>
        )}
      </ConfirmDialog>
    </Stack>
  );
}
