import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import Close from '@mui/icons-material/Close';
import { Alert, Box, Button, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import type { FieldErrors } from '../../../api/client';
import { SetFields } from '../../../components/session/SetFields';
import { maxEntries } from '../../../utils/sessionInput';
import { moveItem, type SessionExerciseDraft } from '../utils/sessionDraft';
import { SessionExerciseTitle } from './SessionExerciseTitle';

const touch = { width: 44, height: 44 };

function OrderButtons({ label, index, count, disabled, onMove }: {
  label: string;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (offset: -1 | 1) => void;
}) {
  return (
    <>
      <IconButton sx={touch} disabled={disabled || index === 0} aria-label={`Move ${label} up`} onClick={() => onMove(-1)}>
        <ArrowUpward fontSize="small" />
      </IconButton>
      <IconButton sx={touch} disabled={disabled || index === count - 1} aria-label={`Move ${label} down`} onClick={() => onMove(1)}>
        <ArrowDownward fontSize="small" />
      </IconButton>
    </>
  );
}

export function SessionExerciseEditor({ exercise, index, count, fields, disabled, onMove, onRemove, onRemoveSet, onChange }: {
  exercise: SessionExerciseDraft;
  index: number;
  count: number;
  fields: FieldErrors;
  disabled: boolean;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
  onRemoveSet: (id: number) => void;
  onChange: (sets: SessionExerciseDraft['sets'], field?: string) => void;
}) {
  const path = `exercises.${exercise.id}`;
  const exerciseError = fields[`${path}.exerciseId`] || fields[`${path}.sets`] || fields[path];
  const headingId = `edit-exercise-${exercise.id}`;
  const atLimit = exercise.sets.length >= maxEntries;

  return (
    <Box component="section" aria-labelledby={headingId} sx={{ minWidth: 0, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', p: { xs: 1, sm: 2 } }}>
      <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1}>
        <SessionExerciseTitle exercise={exercise} headingId={headingId} />
        <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center">
          <OrderButtons label={exercise.name} index={index} count={count} disabled={disabled} onMove={onMove} />
          <Button color="error" disabled={disabled} onClick={onRemove} aria-label={`Remove ${exercise.name}`}>Remove exercise</Button>
        </Stack>
      </Stack>
      {exerciseError && <Alert severity="error">{exerciseError}</Alert>}
      <TableContainer role="region" aria-label={`${exercise.name} editable sets`} tabIndex={0}>
        <Table size="small" aria-label={`${exercise.name} sets`} sx={{ minWidth: 280, tableLayout: 'fixed', '& .MuiTableCell-root': { px: { xs: 0.5, sm: 1.5 } } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: { xs: 34, sm: 56 } }}>Set</TableCell>
              <TableCell align="right">kg *</TableCell>
              <TableCell align="right">Reps *</TableCell>
              <TableCell align="right" sx={{ width: { xs: 140, sm: 156 } }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {exercise.sets.map((set, setIndex) => {
              const label = `${exercise.name} set ${setIndex + 1}`;
              const setPath = `${path}.sets.${set.id}`;
              return (
                <TableRow key={set.id}>
                  <TableCell component="th" scope="row" sx={{ verticalAlign: 'top', pt: 2 }}>{setIndex + 1}</TableCell>
                  <SetFields set={set} label={label} path={setPath} fields={fields} disabled={disabled} required
                    onChange={(field, value) => onChange(exercise.sets.map((row) => row.id === set.id ? { ...row, [field]: value } : row), `${setPath}.${field}`)} />
                  <TableCell align="right" sx={{ verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                    <OrderButtons label={label} index={setIndex} count={exercise.sets.length} disabled={disabled}
                      onMove={(offset) => onChange(moveItem(exercise.sets, setIndex, offset))} />
                    <IconButton sx={touch} disabled={disabled || exercise.sets.length <= 1} aria-label={`Remove ${label}`} onClick={() => onRemoveSet(set.id)}>
                      <Close fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1}>
        <Button disabled={disabled || atLimit} onClick={() => {
          const id = Math.max(0, ...exercise.sets.map((set) => set.id)) + 1;
          onChange([...exercise.sets, { id, weight: '', reps: '' }], `${path}.sets`);
        }}>Add set</Button>
        {atLimit && <Typography variant="caption" color="text.secondary">50-set limit reached</Typography>}
      </Stack>
    </Box>
  );
}
