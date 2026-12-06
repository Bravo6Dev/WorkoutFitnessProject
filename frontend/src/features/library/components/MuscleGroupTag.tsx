import { Chip } from '@mui/material';
import { muscleGroupInk } from '../../../theme';

export function MuscleGroupTag({ name }: { name: string }) {
  const ink = muscleGroupInk[name as keyof typeof muscleGroupInk];
  return <Chip label={name} size="small" variant="outlined" sx={{ color: ink ?? 'text.secondary' }} />;
}
