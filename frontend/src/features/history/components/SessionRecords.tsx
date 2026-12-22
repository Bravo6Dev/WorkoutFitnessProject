import { Box, Stack, Typography } from '@mui/material';
import { PersonalBestMark } from '../../../components/session/PersonalBestMark';
import { surface } from '../../../theme';
import { plural } from '../../../utils/formatNumber';

/** What this workout holds the all-time best for, one line per exercise. */
export function SessionRecords({ records }: { records: { id: number; name: string; bests: string[] }[] }) {
  const count = records.reduce((total, { bests }) => total + bests.length, 0);
  if (!count) return null;
  return (
    <Box component="section" aria-labelledby="workout-records" sx={{ ...surface, p: 2 }}>
      <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1}>
        <PersonalBestMark />
        <Typography variant="h2" id="workout-records">{plural(count, 'personal record')}</Typography>
      </Stack>
      <Box component="ul" sx={{ m: 0, mt: 1, p: 0, listStyle: 'none', overflowWrap: 'anywhere' }}>
        {records.map(({ id, name, bests }) => (
          <Typography component="li" variant="body2" key={id}>
            <Box component="span" fontWeight={650}>{name}</Box>
            <Box component="span" color="text.secondary">: best {bests.join(', ')}</Box>
          </Typography>
        ))}
      </Box>
    </Box>
  );
}
