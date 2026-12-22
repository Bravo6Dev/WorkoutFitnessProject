import { Box, Button, Dialog, Stack, Typography, useMediaQuery } from '@mui/material';
import { keyframes, useTheme } from '@mui/material/styles';
import { Check } from 'lucide-react';
import type { Session } from '../../../api/sessions';
import { getRecords, type PersonalRecord } from '../../../api/stats';
import { ExerciseTile } from '../../../components/exercise/ExerciseTile';
import { PersonalBestMark } from '../../../components/session/PersonalBestMark';
import { formatRecentDate } from '../../../utils/dates';
import { formatKg, formatNumber, plural } from '../../../utils/formatNumber';
import { recordSetLabels } from '../../../utils/recordSetLabels';
import { localToday } from '../../../utils/sessionInput';
import { useHistoryQuery } from '../../history';

const tick = keyframes`0% { transform: scale(.8); } 55% { transform: scale(1.12); } 100% { transform: scale(1); }`;

export function SavedSummary({ session, onDone }: { session: Session | null; onDone: () => void }) {
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  return (
    <Dialog open={!!session} onClose={onDone} fullWidth maxWidth="sm" fullScreen={phone} disableRestoreFocus aria-labelledby="saved-title"
      slotProps={{ paper: { sx: phone ? { borderRadius: 0, border: 0 } : {} } }}>
      {session && <Summary session={session} onDone={onDone} />}
    </Dialog>
  );
}

function Summary({ session, onDone }: { session: Session; onDone: () => void }) {
  // Badges are an extra: the summary stands without them if records cannot be loaded.
  const { data: records } = useHistoryQuery(getRecords, 'Could not load personal records.');
  const byExercise = new Map(records?.map((record: PersonalRecord) => [record.exercise.id, record]));
  const date = formatRecentDate(session.sessionDate, localToday());
  return (
    <Stack sx={{ p: { xs: 2, md: 3 }, gap: 2.5, flex: 1 }}>
      <Stack direction="row" alignItems="center" gap={1.5} sx={{ pt: { xs: 3, md: 0 } }}>
        <Box sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: 1, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'grid', placeItems: 'center', animation: `${tick} 320ms cubic-bezier(.2, .8, .2, 1)`, '& .lucide': { width: 28, height: 28, strokeWidth: 3 } }}>
          <Check aria-hidden />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" component="h2" id="saved-title">Workout saved</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{session.name}, {date === 'Today' || date === 'Yesterday' ? date.toLowerCase() : date}</Typography>
        </Box>
      </Stack>
      <Typography fontSize="1.125rem" fontWeight={650}>{plural(session.setCount, 'set')}, {formatKg(session.volume)} total volume</Typography>
      <Box sx={{ flex: 1 }}>
        {session.exercises.map(({ id, exercise, sets }) => {
          const labels = recordSetLabels(sets, session.id, byExercise.get(exercise.id));
          return (
            <Stack key={id} direction="row" alignItems="flex-start" gap={1.5} sx={{ py: 1.5, borderTop: 1, borderColor: 'divider' }}>
              <ExerciseTile exercise={exercise} size={40} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography component="h3" fontWeight={650} sx={{ overflowWrap: 'anywhere' }}>{exercise.name}</Typography>
                <Stack direction="row" flexWrap="wrap" columnGap={2} rowGap={0.5} sx={{ mt: 0.5 }}>
                  {sets.map((set) => (
                    <Stack key={set.id} direction="row" alignItems="center" gap={0.75}>
                      <Typography variant="body2" color={labels.has(set.id) ? 'text.primary' : 'text.secondary'}>{formatKg(set.weight)} × {formatNumber(set.reps)}</Typography>
                      {labels.has(set.id) && <PersonalBestMark label={`Personal record: ${labels.get(set.id)?.join(', ')}`} detail={labels.get(set.id)?.join(', ')} />}
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Stack>
          );
        })}
      </Box>
      <Button variant="contained" onClick={onDone} sx={{ minHeight: 52, flexShrink: 0 }}>Done</Button>
    </Stack>
  );
}
