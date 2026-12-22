import { Box, Button, IconButton, Stack, Typography } from '@mui/material';
import { Ellipsis } from 'lucide-react';
import { stickyHeaderQuery } from '../../../theme';
import { plural } from '../../../utils/formatNumber';
import { setCounts, type WorkoutDraft } from '../workoutDraft';
import { Elapsed } from './Elapsed';

export function WorkoutHeader({ draft, saving, onOptions, onFinish }: {
  draft: WorkoutDraft;
  saving: boolean;
  onOptions: () => void;
  onFinish: () => void;
}) {
  const { done, total } = setCounts(draft);
  // With no exercise there is nothing to count or save.
  const empty = !draft.exercises.length;
  return (
    <Stack component="header" direction="row" alignItems="center" justifyContent="flex-end" flexWrap="wrap" gap={1}
      sx={{ px: { xs: 2, md: 3 }, py: 1, flexShrink: 0, bgcolor: 'background.default', [stickyHeaderQuery]: { position: 'sticky', top: 0, zIndex: 3 } }}>
      <Box sx={{ flex: '1 1 8rem', minWidth: 0 }}>
        <Typography variant="h3" component="h1" noWrap>{draft.name.trim() || 'Workout'}</Typography>
        <Typography variant="caption" component="p" color="text.secondary">
          {draft.startedAt !== undefined && <><Elapsed startedAt={draft.startedAt} />{!empty && ', '}</>}{!empty && `${done} of ${plural(total, 'set')}`}
        </Typography>
      </Box>
      <IconButton aria-label="Workout details and options" onClick={onOptions} sx={{ width: 44, height: 44, flexShrink: 0, color: 'text.secondary', '& .lucide': { width: 24, height: 24 } }}><Ellipsis /></IconButton>
      {!empty && <Button variant="outlined" loading={saving} onClick={onFinish} sx={{ flexShrink: 0 }}>Finish</Button>}
    </Stack>
  );
}
