import { Box, ButtonBase, Skeleton } from '@mui/material';
import type { MuscleGroup } from '../../../api/muscleGroups';
import { touchTarget } from '../../../theme';

const list = { display: 'flex', flexWrap: 'wrap', gap: 0.75, justifyContent: 'center' } as const;

export function GroupChips({ groups, selectedId, onToggle }: {
  groups: MuscleGroup[] | null;
  selectedId?: number;
  onToggle: (group: MuscleGroup) => void;
}) {
  if (!groups) {
    return (
      <Box sx={list} role="status" aria-label="Loading muscle groups">
        {[72, 64, 96, 80, 80, 92, 60, 100].map((width, index) => <Skeleton key={index} variant="rounded" width={width} height={touchTarget} />)}
      </Box>
    );
  }
  return (
    <Box role="group" aria-label="Muscle group" sx={list}>
      {groups.map((group) => {
        const selected = group.id === selectedId;
        return (
          <ButtonBase key={group.id} aria-pressed={selected} onClick={() => onToggle(group)}
            sx={{
              minHeight: touchTarget, minWidth: touchTarget, px: 1.5, borderRadius: 99, typography: 'caption', fontWeight: 600,
              bgcolor: selected ? 'primary.main' : 'background.raised',
              color: selected ? 'primary.contrastText' : 'text.secondary',
              transition: 'background-color 160ms',
              '&:hover': { color: selected ? 'primary.contrastText' : 'text.primary' },
            }}>
            {group.name}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
