import { Box, Button, Stack, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Link } from 'react-router-dom';
import { plural } from '../../../utils/formatNumber';
import { restStatus } from '../restStatus';
import { useRestAnnouncement } from '../useRestAnnouncement';
import { useRestSeconds } from '../useRestSeconds';
import { setCounts, type WorkoutDraft } from '../workoutDraft';
import { Elapsed } from './Elapsed';
import { Meter } from './Meter';

/** The running workout on Home, with its rest countdown. */
export function ResumeCard({ draft }: { draft: WorkoutDraft }) {
  const { done, total } = setCounts(draft);
  const seconds = useRestSeconds(draft.timer?.endAt);
  const announcement = useRestAnnouncement(draft.timer?.endAt);
  return (
    <Box component="section" aria-label="Workout in progress" sx={{ p: 2, borderRadius: '16px', bgcolor: 'background.raised' }}>
      <Box component="span" role="status" sx={visuallyHidden}>{announcement}</Box>
      <Stack direction="row" alignItems="baseline" justifyContent="space-between" gap={1}>
        <Typography variant="h3" component="h2" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{draft.name.trim() || 'Workout'}</Typography>
        {draft.startedAt !== undefined && <Typography variant="body2" color="text.secondary"><Elapsed startedAt={draft.startedAt} /></Typography>}
      </Stack>
      <Box sx={{ my: 1.5 }}><Meter value={done / (total || 1)} track="control" /></Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        {done} of {plural(total, 'set')} done{draft.timer && <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>. {restStatus(seconds)}</Box>}
      </Typography>
      <Button component={Link} to="/workout" variant="contained" fullWidth>Resume workout</Button>
    </Box>
  );
}
