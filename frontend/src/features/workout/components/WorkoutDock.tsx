import { Box, Button } from '@mui/material';
import { Check, ChevronRight, Plus } from 'lucide-react';
import type { WorkoutActions } from '../useWorkoutActions';
import { focusKey } from '../useWorkoutActions';
import { activeExercise, nextUp, type WorkoutDraft } from '../workoutDraft';
import { allDone } from '../restStatus';
import { RestBar } from './RestBar';

function upNext(draft: WorkoutDraft, restedId: number) {
  const next = nextUp(draft, restedId);
  if (!next) return allDone;
  if (next.exercise.id !== restedId) return `${next.exercise.name}, set ${next.index + 1}`;
  return `Set ${next.index + 1}, ${next.set.weight || '–'} kg × ${next.set.reps || '–'}`;
}

/** The single thumb-zone control: add exercises, complete the set, rest, move on, finish. */
export function WorkoutDock({ draft, saving, actions, onAdd, onFinish }: {
  draft: WorkoutDraft;
  saving: boolean;
  actions: WorkoutActions;
  onAdd: () => void;
  onFinish: () => void;
}) {
  const current = activeExercise(draft);
  const { timer } = draft;
  return (
    <Box sx={{ bgcolor: 'background.default' }}>
      {timer && current ? (
        <RestBar timer={timer} next={upNext(draft, timer.exerciseId)} disabled={saving} onAdjust={actions.adjustRest} onStop={actions.stopRest}
          fallbackTotal={Number(draft.exercises.find(({ id }) => id === timer.exerciseId)?.restSeconds) || 0} />
      ) : <Advance draft={draft} currentId={current?.id} saving={saving} actions={actions} onAdd={onAdd} onFinish={onFinish} />}
    </Box>
  );
}

// One button through every state, so it keeps focus as its job changes.
function Advance({ draft, currentId, saving, actions, onAdd, onFinish }: {
  draft: WorkoutDraft;
  /** Absent while the workout has no exercises. */
  currentId?: number;
  saving: boolean;
  actions: WorkoutActions;
  onAdd: () => void;
  onFinish: () => void;
}) {
  const next = nextUp(draft, currentId);
  const here = !!next && next.exercise.id === currentId;
  const label = currentId === undefined ? 'Add exercises' : !next ? 'Finish workout' : here ? `Complete set ${next.index + 1}` : `Next: ${next.exercise.name}`;
  const load = here && next.set.weight && next.set.reps ? `${next.set.weight} kg × ${next.set.reps}` : '';
  const act = () => {
    if (currentId === undefined) onAdd();
    else if (!next) onFinish();
    else if (here) actions.toggleSet(currentId, next.set.id, 'dock');
    else actions.select(next.exercise.id);
  };
  return (
    <Box sx={{ px: 2, py: 1, maxWidth: 720, mx: 'auto', '@media (max-height: 500px)': { py: 0.5 } }}>
      <Button variant="contained" fullWidth loading={saving} data-focus={focusKey.dock} onClick={act}
        // Read as one run of text, the set number and the weight merge into one figure.
        aria-label={load ? `${label}, ${load}` : undefined}
        startIcon={currentId === undefined ? <Plus /> : here ? <Check /> : undefined} endIcon={!here && next ? <ChevronRight /> : undefined}
        sx={{
          minHeight: 56, fontSize: '1.0625rem', fontWeight: 700, overflowWrap: 'anywhere',
          '& .lucide': { width: 22, height: 22, strokeWidth: 2.4 },
          // A lime ring would vanish on the lime button.
          '&.Mui-focusVisible': { outlineColor: 'primary.contrastText', outlineOffset: -5 },
          '@media (max-height: 500px)': { minHeight: 48 },
        }}>
        <span>
          {label}
          {load && <Box component="span" sx={{ ml: 1.5, fontWeight: 600, opacity: 0.75, whiteSpace: 'nowrap' }}>{load}</Box>}
        </span>
      </Button>
    </Box>
  );
}
