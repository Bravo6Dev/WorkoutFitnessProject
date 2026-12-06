import DeleteOutline from '@mui/icons-material/DeleteOutline';
import EditOutlined from '@mui/icons-material/EditOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { Box, IconButton, Stack, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@mui/material';
import type { Exercise } from '../../../api/exercises';
import { MuscleGroupTag } from './MuscleGroupTag';

interface Props {
  items: Exercise[];
  canEdit: boolean;
  onEdit: (exercise: Exercise) => void;
  onDelete: (exercise: Exercise) => void;
}

const desktopCell = { display: { xs: 'none', md: 'table-cell' } };

function Source({ exercise }: { exercise: Exercise }) {
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      {exercise.isSystem && <LockOutlined fontSize="inherit" />}
      <Typography variant="body2" color="text.secondary">{exercise.isSystem ? 'System' : 'Mine'}</Typography>
    </Stack>
  );
}

export function ExerciseTable({ items, canEdit, onEdit, onDelete }: Props) {
  return (
    <Table size="small" aria-label="Exercises" sx={{ bgcolor: 'background.paper', tableLayout: 'fixed' }}>
      <TableHead>
        <TableRow>
          <TableCell scope="col">Exercise</TableCell>
          <TableCell scope="col" sx={{ ...desktopCell, width: '23%' }}>Muscle group</TableCell>
          <TableCell scope="col" sx={{ ...desktopCell, width: '14%' }}>Source</TableCell>
          <TableCell scope="col" align="right" sx={{ width: 108, px: 1 }}>Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((exercise) => (
          <TableRow key={exercise.id}>
            <TableCell component="th" scope="row" sx={{ overflowWrap: 'anywhere', py: 1.25 }}>
              <Typography fontWeight={650}>{exercise.name}</Typography>
              {exercise.description && (
                <Tooltip title={exercise.description} disableInteractive>
                  <Typography variant="body2" color="text.secondary" noWrap sx={{ display: { xs: 'none', md: 'block' } }}>
                    {exercise.description}
                  </Typography>
                </Tooltip>
              )}
              <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1} sx={{ display: { xs: 'flex', md: 'none' }, mt: 0.5 }}>
                <MuscleGroupTag name={exercise.muscleGroup.name} />
                <Source exercise={exercise} />
              </Stack>
            </TableCell>
            <TableCell sx={desktopCell}><MuscleGroupTag name={exercise.muscleGroup.name} /></TableCell>
            <TableCell sx={desktopCell}><Source exercise={exercise} /></TableCell>
            <TableCell align="right" sx={{ px: 1 }}>
              {exercise.isOwn && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Tooltip title="Edit">
                    <span>
                      <IconButton disabled={!canEdit} aria-label={`Edit ${exercise.name}`} onClick={() => onEdit(exercise)} sx={{ width: 44, height: 44 }}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton aria-label={`Delete ${exercise.name}`} onClick={() => onDelete(exercise)} sx={{ width: 44, height: 44 }}>
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
