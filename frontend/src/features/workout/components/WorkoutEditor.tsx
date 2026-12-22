import { useEffect, useRef, useState } from 'react';
import { Alert, Box, GlobalStyles, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { FieldErrors } from '../../../api/client';
import type { Exercise } from '../../../api/exercises';
import type { Session } from '../../../api/sessions';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { ExerciseInfoSheet } from '../../../components/exercise/ExerciseInfoSheet';
import { SessionExercisePicker } from '../../../components/session/SessionExercisePicker';
import { Dock } from '../../../components/shell/Dock';
import { useDocumentTitle } from '../../../components/useDocumentTitle';
import { paneQuery, shortPhoneQuery, stickyHeaderQuery } from '../../../theme';
import { plural } from '../../../utils/formatNumber';
import { maxEntries } from '../../../utils/sessionInput';
import { useFinishWorkout } from '../useFinishWorkout';
import { useFocusRequest } from '../../../components/useFocusRequest';
import { focusKey, useWorkoutActions } from '../useWorkoutActions';
import { activeExercise, type WorkoutDraft } from '../workoutDraft';
import { ExerciseFocus } from './ExerciseFocus';
import { ExerciseStrip } from './ExerciseStrip';
import { WorkoutDetailsSheet } from './WorkoutDetailsSheet';
import { WorkoutDock } from './WorkoutDock';
import { WorkoutHeader } from './WorkoutHeader';

type Confirmation = { kind: 'discard' } | { kind: 'exercise'; id: number; name: string };

export function WorkoutEditor({ storageKey, draft, notice, onSaved, onDiscard }: {
  storageKey: string;
  draft: WorkoutDraft;
  notice?: string;
  onSaved: (draft: WorkoutDraft, session: Session) => void;
  onDiscard: () => void;
}) {
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  const [fields, setFields] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const [asked, setAsked] = useState<Confirmation | null>(null);
  const [infoId, setInfoId] = useState<number | null>(null);
  const [selection, setSelection] = useState<Exercise[] | null>(null);
  const focus = useFocusRequest();
  const actions = useWorkoutActions(storageKey, { setFields, setMessage, focus });
  const { saving, finish, unfinished, keepGoing } = useFinishWorkout(storageKey, {
    setFields, setMessage, onSaved,
    onInvalid: () => focus(focusKey.invalid),
    onDetailsError: () => setDetailsOpen(true),
  });
  useDocumentTitle(draft.name.trim() || 'Workout');

  const current = activeExercise(draft);
  const currentId = current?.id;
  const at = draft.exercises.findIndex(({ id }) => id === currentId);
  const invalidIds = new Set(Object.keys(fields).flatMap((path) => path.startsWith('exercises.') ? [Number(path.split('.')[1])] : []));
  const full = draft.exercises.length >= maxEntries;
  const openPicker = () => setSelection([]);
  const ask = (next: Confirmation) => { setAsked(next); setConfirm(next); };
  const error = fields.exercises || message;
  const left = unfinished.total - unfinished.done;

  // A newly chosen exercise starts at its top.
  const shownId = useRef(currentId);
  useEffect(() => {
    if (shownId.current === currentId) return;
    shownId.current = currentId;
    if (phone) window.scrollTo({ top: 0 });
  }, [currentId, phone]);

  function confirmed() {
    if (confirm?.kind === 'discard') onDiscard();
    else if (confirm) actions.removeExercise(confirm.id);
    setConfirm(null);
  }

  return (
    <Box data-workout sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <GlobalStyles styles={(theme) => ({
        [stickyHeaderQuery]: { html: { scrollPaddingTop: '4.5rem' } },
        // The exercise name stays in view instead.
        [shortPhoneQuery]: { html: { scrollPaddingTop: '4rem' } },
        // While a snackbar is up, leave room so a newly focused control is not left underneath it.
        [theme.breakpoints.down('md')]: {
          'body:has(.MuiSnackbar-root) [data-workout]': { paddingBottom: '6rem' },
          'body:has(.MuiSnackbar-root) [data-workout] [data-focus]': { scrollMarginBottom: '6rem' },
        },
      })} />
      <WorkoutHeader draft={draft} saving={saving} onOptions={() => setDetailsOpen(true)} onFinish={() => void finish()} />
      {(notice || error) && (
        <Box sx={{ px: 2, pb: 1, display: 'grid', gap: 1, flexShrink: 0 }}>
          {notice && <Alert severity="warning">{notice}</Alert>}
          {error && <Alert severity="error" tabIndex={-1} data-focus={focusKey.invalid} onClose={() => { setMessage(''); setFields((previous) => ({ ...previous, exercises: '' })); }}>{error}</Alert>}
        </Box>
      )}
      {phone && current && <ExerciseStrip phone exercises={draft.exercises} activeId={currentId} invalidIds={invalidIds} addDisabled={saving || full} onSelect={actions.select} onAdd={openPicker} />}
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0, [paneQuery]: { overflow: 'hidden' } }}>
        {!phone && current && <ExerciseStrip phone={false} exercises={draft.exercises} activeId={currentId} invalidIds={invalidIds} addDisabled={saving || full} onSelect={actions.select} onAdd={openPicker} />}
        {current ? (
          <ExerciseFocus key={current.id} exercise={current} fields={fields} disabled={saving} phone={phone} actions={actions}
            previousId={draft.exercises[at - 1]?.id} nextId={draft.exercises[at + 1]?.id}
            onDetails={() => setInfoId(current.id)} onRemove={() => ask({ kind: 'exercise', id: current.id, name: current.name })} />
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ m: 'auto', p: 3, textAlign: 'center' }}>Add an exercise to begin logging sets.</Typography>
        )}
      </Box>
      <Dock><WorkoutDock draft={draft} saving={saving} actions={actions} onAdd={openPicker} onFinish={() => void finish()} /></Dock>

      <WorkoutDetailsSheet open={detailsOpen} draft={draft} fields={fields} disabled={saving} actions={actions}
        onClose={() => setDetailsOpen(false)} onDiscard={() => { setDetailsOpen(false); ask({ kind: 'discard' }); }} />
      <ExerciseInfoSheet exercise={draft.exercises.find(({ id }) => id === infoId) ?? null} onClose={() => setInfoId(null)} />
      <SessionExercisePicker selection={selection} excludedIds={draft.exercises.map(({ id }) => id)} onSelectionChange={setSelection}
        onAdd={() => { if (selection) actions.addExercises(selection); setSelection(null); }} />
      <ConfirmDialog open={!!confirm}
        title={asked?.kind === 'exercise' ? `Remove ${asked.name}?` : 'Discard this workout?'}
        description={asked?.kind === 'exercise' ? 'Its logged sets will be removed from this workout.' : 'Nothing will be saved.'}
        confirmLabel={asked?.kind === 'exercise' ? 'Remove exercise' : 'Discard workout'}
        cancelLabel={asked?.kind === 'exercise' ? 'Cancel' : 'Keep going'}
        onCancel={() => setConfirm(null)} onConfirm={confirmed} />
      <ConfirmDialog open={unfinished.open} destructive={false}
        title={`Finish with ${unfinished.done} of ${plural(unfinished.total, 'set')} done?`}
        description={left === 1 ? "The other set won't be saved." : `The other ${left} sets won't be saved.`}
        confirmLabel="Finish workout" cancelLabel="Keep going"
        onCancel={keepGoing} onConfirm={() => { keepGoing(); void finish(true); }} />
    </Box>
  );
}
