import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import type { Exercise } from '../../../api/exercises';
import { EmptyState } from '../../../components/EmptyState';
import { ExerciseInfoSheet } from '../../../components/exercise/ExerciseInfoSheet';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { PageHeader } from '../../../components/PageHeader';
import { dockHeight } from '../../../theme';
import { useAuth } from '../../auth';
import { BodyMap } from '../components/BodyMap';
import { DeleteExerciseDialog } from '../components/DeleteExerciseDialog';
import { ExerciseForm } from '../components/ExerciseForm';
import { ExerciseGallery, GallerySkeleton } from '../components/ExerciseGallery';
import { GroupChips } from '../components/GroupChips';
import { useExerciseSearch } from '../hooks/useExerciseSearch';
import { useLibraryMemory, useRememberLibrary } from '../hooks/useLibraryMemory';
import { useMuscleGroups } from '../hooks/useMuscleGroups';

export function LibraryScreen() {
  const notify = useSnackbar();
  const userId = useAuth().user!.id;
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const groupId = Math.max(0, Math.trunc(Number(params.get('group')) || 0)) || undefined;
  const previous = useLibraryMemory(userId);
  const state = useExerciseSearch(search, groupId, previous.loaded);
  const { groups, error: groupError, retry: retryGroups } = useMuscleGroups(previous.groups);
  useRememberLibrary(userId, state.loaded, groups);

  const [viewing, setViewing] = useState<Exercise | null>(null);
  const [editing, setEditing] = useState<Exercise | null | undefined>();
  const [deleting, setDeleting] = useState<Exercise | null>(null);
  const [deletedId, setDeletedId] = useState<number>();
  const heading = useRef<HTMLHeadingElement>(null);
  const canEdit = Boolean(groups?.length);

  // The deleted exercise's tile is gone, so focus moves to the list's heading.
  useEffect(() => {
    if (deletedId !== undefined) heading.current?.focus();
  }, [deletedId]);

  // Replaced, not pushed, so Back leaves the library instead of undoing keystrokes.
  function filterBy(nextSearch: string, nextGroup?: number) {
    const next = new URLSearchParams();
    if (nextSearch) next.set('q', nextSearch);
    if (nextGroup) next.set('group', String(nextGroup));
    setParams(next, { replace: true });
  }
  const toggleGroup = (id: number) => filterBy(search, id === groupId ? undefined : id);

  const { results, loaded, stale } = state;
  const items = results && 'items' in results ? results.items : null;
  const shownGroupId = results ? loaded?.groupId : groupId;
  const title = shownGroupId ? groups?.find(({ id }) => id === shownGroupId)?.name ?? 'Exercises' : 'All muscles';
  const filtered = Boolean(loaded?.term || loaded?.groupId);

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '280px minmax(0, 1fr)', lg: '360px minmax(0, 1fr)' },
      gridTemplateAreas: { xs: '"top" "picker" "list"', md: '"picker top" "picker list"' },
      gridTemplateRows: { md: 'auto 1fr' },
      columnGap: 4,
    }}>
      <Box sx={{ gridArea: 'top', minWidth: 0 }}>
        <PageHeader title="Library" action={
          <Button variant="contained" color="inherit" startIcon={<Plus />} disabled={!canEdit} onClick={() => setEditing(null)}>Add exercise</Button>
        } />
        <TextField type="search" fullWidth sx={{ mt: 2 }} placeholder="Search exercises" value={search} onChange={(event) => filterBy(event.target.value, groupId)}
          slotProps={{
            htmlInput: { 'aria-label': 'Search exercises' },
            input: { startAdornment: <InputAdornment position="start"><Search aria-hidden /></InputAdornment> },
          }} />
      </Box>

      <Box sx={(theme) => ({
        gridArea: 'picker', minWidth: 0, display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 }, mt: { xs: 2, md: 0 },
        [theme.breakpoints.up('md')]: {
          // Fills the window while the gallery scrolls, and scrolls itself when the window is too short.
          position: 'sticky', top: theme.spacing(4), alignSelf: 'start', justifyContent: 'safe center', overflowY: 'auto', p: 0.5,
          height: `calc(100dvh - ${theme.spacing(8)} - ${dockHeight})`,
        },
      })}>
        <BodyMap groups={groups?.map(({ name }) => name) ?? []} selected={groups?.find(({ id }) => id === groupId)?.name}
          onPick={(name) => { const group = groups?.find((candidate) => candidate.name === name); if (group) toggleGroup(group.id); }} />
        {groupError ? (
          <Alert severity="error" action={<Button color="inherit" onClick={retryGroups}>Retry</Button>}>
            Muscle groups could not be loaded. {groupError}
          </Alert>
        ) : <GroupChips groups={groups} selectedId={groupId} onToggle={({ id }) => toggleGroup(id)} />}
      </Box>

      <Box sx={{ gridArea: 'list', minWidth: 0, mt: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ minHeight: 44, mb: 1 }}>
          <Typography ref={heading} tabIndex={-1} variant="h2" aria-live="polite" aria-atomic sx={{ minWidth: 0, '&:focus': { outline: 'none' } }}>
            {title} {items && <Box component="span" sx={{ color: 'text.secondary', fontWeight: 550 }}>{items.length}</Box>}
          </Typography>
          {groupId !== undefined && <Button color="inherit" onClick={() => { filterBy(search); heading.current?.focus(); }}>Show all</Button>}
        </Stack>
        <Box aria-busy={stale} sx={{ opacity: stale && results ? 0.5 : 1, transition: 'opacity 160ms 120ms' }}>
          {!results ? <GallerySkeleton />
            : 'error' in results ? <Alert severity="error" action={<Button color="inherit" onClick={state.refresh}>Retry</Button>}>{results.error}</Alert>
              : results.items.length > 0 ? <ExerciseGallery items={results.items} onOpen={setViewing} />
                : filtered ? (
                  <EmptyState message="No exercises match. Try a different search or muscle group."
                    action={<Button variant="contained" color="inherit" onClick={() => { filterBy(''); heading.current?.focus(); }}>Clear filters</Button>} />
                ) : (
                  <EmptyState message="Your exercise library is empty. Add an exercise to get started."
                    action={<Button variant="contained" startIcon={<Plus />} disabled={!canEdit} onClick={() => setEditing(null)}>Add exercise</Button>} />
                )}
        </Box>
      </Box>

      <ExerciseInfoSheet exercise={viewing} onClose={() => setViewing(null)} actions={viewing?.isOwn ? (
        <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 2 }}>
          <Button variant="contained" color="inherit" startIcon={<Pencil />} disabled={!canEdit} onClick={() => setEditing(viewing)}>Edit</Button>
          <Button color="error" startIcon={<Trash2 />} onClick={() => setDeleting(viewing)}>Delete</Button>
        </Stack>
      ) : undefined} />
      {editing !== undefined && groups && (
        <ExerciseForm exercise={editing} groups={groups} onCancel={() => setEditing(undefined)} onSaved={() => {
          setEditing(undefined);
          setViewing(null);
          state.refresh();
          notify(editing ? 'Exercise updated' : 'Exercise added');
        }} />
      )}
      <DeleteExerciseDialog exercise={deleting} onCancel={() => setDeleting(null)} onDeleted={(id) => {
        setDeleting(null);
        setViewing(null);
        state.remove(id);
        state.refresh();
        setDeletedId(id);
      }} />
    </Box>
  );
}
