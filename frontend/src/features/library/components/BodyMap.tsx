import { useState } from 'react';
import { Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useFigureData } from '../../../components/exercise/figureStore';

const views = ['front', 'back'] as const;

/**
 * Front and back bodies where pressing a muscle picks its group. A pointer shortcut only: the group
 * buttons beside it are the accessible control, so this is hidden from assistive technology.
 */
export function BodyMap({ groups, selected, onPick }: {
  /** Names of the groups that can be picked. */
  groups: readonly string[];
  selected?: string;
  onPick: (group: string) => void;
}) {
  const { palette } = useTheme();
  const { data } = useFigureData();
  const [hovered, setHovered] = useState('');
  const groupOf = data && Object.fromEntries(Object.entries(data.figures)
    .filter(([name]) => name !== 'Full Body' && groups.includes(name))
    .flatMap(([name, figure]) => figure.on.map((muscle) => [muscle, name])));

  return (
    <Box aria-hidden sx={{ display: 'flex', justifyContent: 'center', gap: 2, height: { xs: 264, md: 'clamp(240px, calc(100dvh - 340px), 440px)' }, flexShrink: 0 }}>
      {data && groupOf && views.map((view) => (
        <svg key={view} viewBox="190 40 644 1456" height="100%" style={{ maxWidth: '50%' }}>
          {data.body[view].outline.map((d, index) => <path key={index} d={d} fill={palette.figure.base} stroke={palette.control} strokeWidth="3" />)}
          {data.body[view].muscles.map(([muscle, d], index) => {
            const group: string | undefined = groupOf[muscle];
            const lit = selected === 'Full Body' ? groups.length > 0 : group !== undefined && group === selected;
            return (
              <path key={index} d={d} stroke={palette.background.default} strokeWidth="3"
                fill={lit ? palette.primary.main : group && group === hovered ? palette.control : palette.figure.muscle}
                style={{ cursor: group ? 'pointer' : 'default', transition: 'fill 160ms' }}
                onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(group ?? ''); }}
                onPointerLeave={() => setHovered('')}
                onClick={() => { if (group) onPick(group); }} />
            );
          })}
        </svg>
      ))}
    </Box>
  );
}
