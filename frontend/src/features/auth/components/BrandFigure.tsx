import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useFigureData } from '../../../components/exercise/figureStore';

const sides = [
  { view: 'front', lit: ['CHEST', 'QUADS'] },
  { view: 'back', lit: ['LATS', 'RHOMBOIDS', 'TRAPEZIUS', 'CALVES'] },
] as const;

/** The muscle figure as the product's picture: whole bodies beside the form, head to hips above it on phones. */
export function BrandFigure() {
  const { palette, breakpoints } = useTheme();
  const wide = useMediaQuery(breakpoints.up('md'), { noSsr: true });
  const { data } = useFigureData();

  return (
    <Box aria-hidden sx={{ display: 'flex', justifyContent: 'center', gap: 2, height: 1 }}>
      {data && sides.map(({ view, lit }) => (
        <Box
          component="svg"
          key={view}
          viewBox={wide ? '190 40 644 1456' : '190 40 644 620'}
          preserveAspectRatio="xMidYMin meet"
          sx={wide ? { height: 1, flex: 1, minWidth: 0, maxWidth: 240 } : { height: 1, aspectRatio: '644 / 620' }}
        >
          <use href={`#body-${view}`} width="1024" height="1536" />
          {data.body[view].muscles.map(([muscle, path], index) => (lit as readonly string[]).includes(muscle)
            && <path key={index} d={path} fill={palette.primary.main} stroke={palette.background.paper} strokeWidth="2.5" />)}
        </Box>
      ))}
    </Box>
  );
}
