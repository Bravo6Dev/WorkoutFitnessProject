import type { ReactNode } from 'react';
import { Box, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { BodySprite } from '../../../components/exercise/MuscleFigure';
import { useDocumentTitle } from '../../../components/useDocumentTitle';
import { productName } from '../../../product';
import { touchTarget } from '../../../theme';
import { BrandFigure } from './BrandFigure';

interface Props {
  title: string;
  alternate: { text: string; label: string; path: string };
  children: ReactNode;
}

export function AuthFrame({ title, alternate, children }: Props) {
  useDocumentTitle(title);

  return (
    // Placed from the top, not centred, so nothing moves between the short login form and the longer registration form.
    <Box component="main" sx={{ minHeight: '100dvh', px: { xs: 2, sm: 3, md: 5 }, pt: { xs: 2, md: 'max(32px, calc(50dvh - 320px))' }, pb: 4 }}>
      <BodySprite />
      <Box sx={{
        mx: 'auto',
        maxWidth: { xs: 440, md: 1040 },
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 440px)' },
        alignItems: 'start',
        columnGap: { md: 6, lg: 12 },
        rowGap: 2,
      }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography component="p" sx={{ typography: { xs: 'h2', md: 'h1' }, overflowWrap: 'anywhere' }}>{productName}</Typography>
          <Typography color="text.secondary" sx={{ display: { xs: 'none', md: 'block' }, mt: 1.5 }}>
            Log your workouts set by set, then review your records and progress.
          </Typography>
          {/* A set height holds the figure's place, so the form never moves when the paths arrive. */}
          <Box sx={{ mt: { xs: 1.5, md: 4 }, height: { xs: 'clamp(128px, 23vh, 160px)', md: 'clamp(360px, calc(100dvh - 260px), 480px)' } }}>
            <BrandFigure />
          </Box>
        </Box>
        <Box sx={{
          minWidth: 0,
          p: { md: 4 },
          bgcolor: { md: 'background.paper' },
          borderRadius: '16px',
        }}>
          <Typography variant="h1">{title}</Typography>
          {children}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>
            {alternate.text}{' '}
            <Link
              component={RouterLink}
              to={alternate.path}
              sx={{ display: 'inline-flex', alignItems: 'center', minHeight: touchTarget, fontWeight: 650 }}
            >
              {alternate.label}
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
