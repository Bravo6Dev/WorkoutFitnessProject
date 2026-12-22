import { Box, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import type { Session } from '../../../api/sessions';
import { PersonalBestMark } from '../../../components/session/PersonalBestMark';
import { surface } from '../../../theme';
import { formatKg, formatNumber } from '../../../utils/formatNumber';
import { SessionExerciseTitle } from './SessionExerciseTitle';

export function SessionExerciseResult({ entry: { id, exercise, sets, volume }, personalBests }: {
  entry: Session['exercises'][number];
  personalBests: Map<number, string[]>;
}) {
  const headingId = `saved-exercise-${id}`;
  return (
    <Box component="section" aria-labelledby={headingId} sx={{ ...surface, p: { xs: 1.5, sm: 2 } }}>
      <SessionExerciseTitle exercise={exercise} headingId={headingId} />
      <Table size="small" aria-label={`${exercise.name} sets`} sx={{ mt: 1, '& .MuiTableCell-root': { px: 0.5 } }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: '2.5rem' }}>Set</TableCell>
            <TableCell>Weight × reps</TableCell>
            <TableCell align="right" sx={{ width: '1%', whiteSpace: 'nowrap' }}>Volume</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sets.map((set) => {
            const bests = personalBests.get(set.id)?.join(', ');
            return (
              <TableRow key={set.id}>
                <TableCell component="th" scope="row" sx={{ color: 'text.secondary' }}>{set.position}</TableCell>
                <TableCell>
                  <Stack direction="row" flexWrap="wrap" alignItems="center" columnGap={1} rowGap={0.5}>
                    <Typography component="span" variant="body2" fontWeight={650}>{formatKg(set.weight)} × {formatNumber(set.reps)}</Typography>
                    {bests && (
                      // The words sit outside the badge so that they can wrap at large text sizes.
                      <Box component="span" sx={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75 }}>
                        <PersonalBestMark label={`Personal record: ${bests}`} />
                        <Typography component="span" variant="caption" color="text.secondary">{bests}</Typography>
                      </Box>
                    )}
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{formatKg(set.volume)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <Stack direction="row" flexWrap="wrap" justifyContent="space-between" columnGap={2} sx={{ borderTop: 1, borderColor: 'divider', px: 0.5, pt: 1.5 }}>
        <Typography variant="body2" color="text.secondary">Exercise volume</Typography>
        <Typography variant="body2" fontWeight={700}>{formatKg(volume)}</Typography>
      </Stack>
    </Box>
  );
}
