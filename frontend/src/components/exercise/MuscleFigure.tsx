import { memo } from 'react';
import { useTheme } from '@mui/material/styles';
import type { View } from './figureData';
import { useFigureData } from './figureStore';

const views: View[] = ['front', 'back'];
const fullView = '190 40 644 1456';

/** The unlit body, drawn once per page. Each figure references it and adds only its lit muscles. */
export const BodySprite = memo(function BodySprite() {
  const { palette } = useTheme();
  const { data } = useFigureData(false);
  if (!data) return null;
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      {views.map((view) => (
        <symbol key={view} id={`body-${view}`} viewBox="0 0 1024 1536" overflow="visible">
          {data.body[view].outline.map((d, index) => <path key={index} d={d} fill={palette.figure.base} stroke={palette.control} strokeWidth="3" />)}
          {data.body[view].muscles.map(([, d], index) => <path key={index} d={d} fill={palette.figure.muscle} stroke={palette.background.paper} strokeWidth="2.5" />)}
        </symbol>
      ))}
    </svg>
  );
});

/** A body with one muscle group lit. `crop` frames the lit region; without it the whole body shows. */
export function MuscleFigure({ data, group, view, crop }: {
  data: typeof import('./figureData'); group: string; view?: View; crop?: boolean;
}) {
  const { palette } = useTheme();
  const figure = data.figures[group];
  const shown = view ?? figure.view;
  const lit = group === 'Shoulders' && shown === 'back' ? ['SHOULDERS_REAR', 'SHOULDERS_SIDE'] : figure.on;
  return (
    <svg viewBox={crop ? figure.crop : fullView} width="100%" height="100%" role="img" aria-label={`${group} highlighted, ${shown} view`}>
      <use href={`#body-${shown}`} width="1024" height="1536" />
      {data.body[shown].muscles.map(([muscle, d], index) => (lit[0] === '*' || lit.includes(muscle))
        && <path key={index} d={d} fill={palette.primary.main} stroke={palette.background.paper} strokeWidth="2.5" />)}
    </svg>
  );
}
