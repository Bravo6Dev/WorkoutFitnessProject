import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Box, Stack } from '@mui/material';
import { Trash2 } from 'lucide-react';

const lockDistance = 10;
const removeDistance = 88;
const maxDistance = 140;

/** Drag left to remove, on touch and pen. The row's remove button does the same for everyone. */
export function Swipe({ onRemove, disabled, children }: { onRemove: () => void; disabled?: boolean; children: ReactNode }) {
  const [offset, setOffset] = useState(0);
  const gesture = useRef<{ x: number; y: number; dragging: boolean; offset: number } | null>(null);
  const swiped = useRef(false);

  function reset() {
    gesture.current = null;
    setOffset(0);
  }

  function start(event: PointerEvent) {
    swiped.current = false;
    // Dragging inside the focused field selects its text.
    const selecting = event.target instanceof HTMLInputElement && event.target === document.activeElement;
    if (disabled || event.pointerType === 'mouse' || !event.isPrimary || selecting) return;
    gesture.current = { x: event.clientX, y: event.clientY, dragging: false, offset: 0 };
  }

  function move(event: PointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (!current) return;
    const x = event.clientX - current.x;
    const y = event.clientY - current.y;
    if (!current.dragging) {
      if (Math.abs(x) < lockDistance && Math.abs(y) < lockDistance) return;
      // Whichever direction wins first owns the gesture.
      if (Math.abs(y) >= Math.abs(x) || x > 0) return reset();
      current.dragging = true;
      swiped.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    current.offset = Math.min(0, Math.max(-maxDistance, x));
    setOffset(current.offset);
  }

  function end() {
    const distance = gesture.current?.offset ?? 0;
    reset();
    if (distance < -removeDistance) onRemove();
  }

  const armed = offset < -removeDistance;
  return (
    <Box sx={{ position: 'relative', borderRadius: 1, overflow: offset ? 'hidden' : undefined, touchAction: 'pan-y' }}
      onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={reset}
      // Touch pointers are captured by the pressed child first; only losing our own capture ends the swipe.
      onLostPointerCapture={(event) => { if (event.target === event.currentTarget) reset(); }}
      onClickCapture={(event) => {
        if (!swiped.current) return;
        swiped.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}>
      {offset < 0 && (
        <Stack aria-hidden direction="row" alignItems="center" justifyContent="flex-end" gap={1}
          sx={{ position: 'absolute', inset: 0, pr: 2, bgcolor: armed ? 'error.main' : 'background.raised', color: armed ? 'error.contrastText' : 'error.main', fontWeight: 650, fontSize: '0.875rem' }}>
          <Trash2 />Remove
        </Stack>
      )}
      <Box sx={{ position: 'relative', borderRadius: 1, bgcolor: offset ? 'background.default' : undefined, transform: offset ? `translateX(${offset}px)` : 'none', transition: offset ? 'none' : 'transform 200ms cubic-bezier(.2, .8, .2, 1)' }}>
        {children}
      </Box>
    </Box>
  );
}
