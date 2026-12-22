import { Box, Link, Typography } from '@mui/material';

export function ArtworkCredits() {
  return (
    <Box component="section" aria-labelledby="artwork-credits">
      <Typography variant="h2" id="artwork-credits" sx={{ mb: 1 }}>Artwork credits</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Exercise illustrations are adapted from <Link href="https://github.com/everkinetic/data" target="_blank" rel="noreferrer">Everkinetic</Link>,
        licensed under <Link href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</Link>.
        They were recoloured, cropped and had their background removed, and are shared under the same licence.
      </Typography>
      <Typography variant="body2" color="text.secondary">
        The muscle figure uses path data from <Link href="/illustrations/THIRD-PARTY.md" target="_blank">MuscleMap</Link>, © 2026 Jsplice / MuscleMap contributors, under the MIT licence.
      </Typography>
    </Box>
  );
}
