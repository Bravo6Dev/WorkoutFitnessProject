import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDockSlot } from './dock-context';

/** Puts a screen's own controls in the shell's bottom stack, so `dockHeight` accounts for them. */
export function Dock({ children }: { children: ReactNode }) {
  const slot = useDockSlot();
  return slot && createPortal(children, slot);
}
