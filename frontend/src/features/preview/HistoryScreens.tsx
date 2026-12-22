import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BackLink } from '../../components/BackLink';
import { PageHeader } from '../../components/PageHeader';
import { surface } from '../../theme';
import { formatDate } from '../../utils/dates';
import { formatKg, formatNumber } from '../../utils/formatNumber';
import { HistoryMonth } from '../history/components/HistoryMonth';
import { SessionExerciseResult } from '../history/components/SessionExerciseResult';
import { SessionExerciseTitle } from '../history/components/SessionExerciseTitle';
import { session, sessions } from './content';

export function HistoryScreen() {
  return (
    <Stack spacing={2.5}>
      <PageHeader title="History" />
      <Stack spacing={4}>
        {['2026-12', '2026-11'].map((month) => <HistoryMonth key={month} month={month} sessions={sessions.filter((item) => item.sessionDate.startsWith(month))} />)}
      </Stack>
    </Stack>
  );
}

export function SessionDetailScreen() {
  const totals = [['Sets', formatNumber(session.setCount)], ['Reps', formatNumber(session.repCount)], ['Total volume', formatKg(session.volume)]];
  return (
    <Stack spacing={2.5}>
      <BackLink to="/history">Back to history</BackLink>
      <PageHeader title={session.name} description={formatDate(session.sessionDate)}
        action={<Button component={Link} to="/history/1/edit" variant="outlined" startIcon={<Pencil aria-hidden />}>Edit</Button>} />
      <Stack component="dl" direction="row" useFlexGap flexWrap="wrap" columnGap={5} sx={{ m: 0, py: 1.5, borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        {totals.map(([label, value]) => (
          <Box key={label} sx={{ display: 'flex', flexDirection: 'column-reverse' }}>
            <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
            <Typography component="dd" variant="h2" sx={{ m: 0 }}>{value}</Typography>
          </Box>
        ))}
      </Stack>
      <Typography>{session.notes}</Typography>
      {session.exercises.map((entry, index) => (
        <SessionExerciseResult key={entry.id} entry={entry} personalBests={new Map(index === 0 ? [[1, ['Best weight']]] : [])} />
      ))}
      <Button color="error" startIcon={<Trash2 aria-hidden />} sx={{ alignSelf: 'flex-start' }}>Delete workout</Button>
    </Stack>
  );
}

export function SessionEditScreen() {
  return (
    <Stack spacing={2.5}>
      <PageHeader title="Edit workout" />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Workout name" required fullWidth defaultValue={session.name} />
        <TextField label="Workout date" type="date" required defaultValue={session.sessionDate} slotProps={{ inputLabel: { shrink: true } }} />
      </Stack>
      <TextField label="Notes" multiline minRows={2} defaultValue={session.notes} />
      {session.exercises.map((entry) => (
        <Box key={entry.id} sx={{ ...surface, p: 2 }}>
          <SessionExerciseTitle exercise={entry.exercise} headingId={`edit-exercise-${entry.id}`} />
          {entry.sets.map((set) => (
            <Stack key={set.id} direction="row" alignItems="center" gap={1} sx={{ mt: 1.5 }}>
              <Typography color="text.secondary" sx={{ width: '2rem' }}>{set.position}</Typography>
              <TextField label="kg" size="small" defaultValue={set.weight} />
              <TextField label="Reps" size="small" defaultValue={set.reps} />
            </Stack>
          ))}
          <Button color="inherit" startIcon={<Plus />} sx={{ mt: 1 }}>Add set</Button>
        </Box>
      ))}
      <Button variant="contained" color="inherit" startIcon={<Plus />}>Add exercises</Button>
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button color="inherit" component={Link} to="/history/1">Cancel</Button>
        <Button variant="contained">Save changes</Button>
      </Stack>
    </Stack>
  );
}
