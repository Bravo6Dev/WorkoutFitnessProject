import { useLayoutEffect, useRef, type UIEvent } from 'react';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import type { RoutineSummary } from '../../../api/routines';
import type { RoutineDetails } from '../useRoutineDetails';
import { RoutineStage } from './RoutineStage';

/** More routines than this get a position count instead of a row of dots. */
const maxDots = 8;

/** Phone: routines side by side, one on stage with the next peeking in. */
export function RoutineStrip({ routines, details, at, resuming, onMove, onRetry }: {
  routines: RoutineSummary[];
  details: Record<number, RoutineDetails>;
  at: number;
  resuming: boolean;
  onMove: (index: number) => void;
  onRetry: (id: number) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const selected = useRef(at);
  const width = useRef(0);
  const order = routines.map(({ id }) => id).join();

  useLayoutEffect(() => { selected.current = at; });

  // A scroll position means nothing once the strip is new, resized or reordered, so the selected card is put back.
  useLayoutEffect(() => {
    const box = strip.current!;
    const show = () => {
      width.current = box.clientWidth;
      const card = box.children[selected.current] as HTMLElement;
      box.scrollTo({ left: card.offsetLeft - 16, behavior: 'instant' });
    };
    show();
    const observer = new ResizeObserver(() => { if (box.clientWidth !== width.current) show(); });
    observer.observe(box);
    return () => observer.disconnect();
  }, [order]);

  function scrolled(event: UIEvent<HTMLDivElement>) {
    const box = event.currentTarget;
    // A scroll made by a change of width is layout, not a choice.
    if (box.clientWidth !== width.current) return;
    const cards = [...box.children] as HTMLElement[];
    // The last card cannot reach its snap position, so the end of the scroll counts as it.
    if (box.scrollLeft >= box.scrollWidth - box.clientWidth - 2) return onMove(cards.length - 1);
    const distance = (card: HTMLElement) => Math.abs(card.offsetLeft - 16 - box.scrollLeft);
    onMove(cards.reduce((best, card, index) => distance(card) < distance(cards[best]) ? index : best, 0));
  }

  return (
    <>
      <Box ref={strip} role="region" aria-label="Your routines" tabIndex={0} onScroll={scrolled}
        sx={{ position: 'relative', display: 'flex', gap: 1.5, px: 2, mt: 1.5, overflowX: 'auto', scrollSnapType: 'x mandatory', scrollPaddingInline: '16px', scrollbarWidth: 'none', scrollBehavior: 'smooth' }}>
        {routines.map((routine, index) => (
          <Box key={routine.id} sx={{ flex: routines.length > 1 ? '0 0 calc(100% - 56px)' : '0 0 100%', minWidth: 0, scrollSnapAlign: 'start', '&:last-of-type:not(:only-of-type)': { mr: 2 } }}>
            {/* Cards far from view are filled in when scrolled near. */}
            <RoutineStage compact routine={routine} details={details[routine.id]} resuming={resuming || index !== at} onRetry={() => onRetry(routine.id)} />
          </Box>
        ))}
      </Box>
      {routines.length > maxDots ? (
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ my: 1 }}>{at + 1} of {routines.length}</Typography>
      ) : routines.length > 1 && (
        <Stack direction="row" justifyContent="center" gap={0.5}>
          {routines.map((routine, index) => (
            <ButtonBase key={routine.id} aria-label={`Show ${routine.name}`} aria-current={index === at}
              onClick={() => { const card = strip.current?.children[index] as HTMLElement; strip.current?.scrollTo({ left: card.offsetLeft - 16 }); }}
              sx={{ width: 28, height: 44, borderRadius: 1 }}>
              <Box sx={{ width: index === at ? 20 : 8, height: 8, borderRadius: 99, bgcolor: index === at ? 'text.primary' : 'control', transition: 'width 200ms' }} />
            </ButtonBase>
          ))}
        </Stack>
      )}
    </>
  );
}
