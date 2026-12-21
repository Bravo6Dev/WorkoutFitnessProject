import { Chip } from '@mui/material';

export function MuscleGroupTag({ name }: { name: string }) {
  return <Chip label={name} size="small" />;
}
