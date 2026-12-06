import { Link, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { PersonalRecord } from '../../../api/stats';
import { EmptyState } from '../../../components/EmptyState';
import { PersonalBestMark } from '../../../components/session/PersonalBestMark';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { formatDate } from '../utils/dates';

function RecordCell({ value, record }: { value: string; record: PersonalRecord['bestWeight' | 'bestReps' | 'bestVolume'] }) {
  return (
    <TableCell sx={{ whiteSpace: 'nowrap' }}>
      <Stack direction="row" alignItems="center" gap={1}>
        <Typography variant="body2" fontWeight={700}>{value}</Typography>
        <PersonalBestMark />
      </Stack>
      <Link component={RouterLink} to={`/history/${record.sessionId}`} variant="body2" sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}>
        {formatDate(record.sessionDate)}
      </Link>
    </TableCell>
  );
}

export function RecordsTable({ records }: { records: PersonalRecord[] }) {
  if (!records.length) return <EmptyState message="No records yet — finish a workout to set your first PB." />;

  return (
    <TableContainer sx={{ bgcolor: 'background.paper' }}>
      <Table size="small" aria-label="All-time personal records">
        <TableHead>
          <TableRow>
            <TableCell>Exercise</TableCell><TableCell>Best weight</TableCell><TableCell>Best reps</TableCell><TableCell>Best set volume</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.map(({ exercise, bestWeight, bestReps, bestVolume }) => (
            <TableRow key={exercise.id}>
              <TableCell component="th" scope="row">
                <Typography variant="body2" fontWeight={700}>{exercise.name}</Typography>
                <Typography variant="body2" color="text.secondary">{exercise.muscleGroup.name}{exercise.deleted && ' · Deleted'}</Typography>
              </TableCell>
              <RecordCell record={bestWeight} value={`${formatKg(bestWeight.value)} × ${formatNumber(bestWeight.reps)}`} />
              <RecordCell record={bestReps} value={`${formatNumber(bestReps.value)} reps @ ${formatKg(bestReps.weight)}`} />
              <RecordCell record={bestVolume} value={formatKg(bestVolume.value)} />
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
