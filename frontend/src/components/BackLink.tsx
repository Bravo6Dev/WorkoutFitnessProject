import type { ReactNode } from 'react';
import { Button } from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { touchTarget } from '../theme';

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Button component={Link} to={to} startIcon={<ArrowLeft aria-hidden />}
      // The offsets cancel the padding and the icon's own inset, so the arrow lines up with the page title.
      // A relative shift, because a parent Stack resets its children's margins.
      sx={{ alignSelf: 'flex-start', minWidth: touchTarget, px: 1, position: 'relative', left: -8, '& .MuiButton-startIcon': { ml: -0.5 } }}>
      {children}
    </Button>
  );
}
