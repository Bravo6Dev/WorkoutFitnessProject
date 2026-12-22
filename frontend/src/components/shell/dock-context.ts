import { createContext, useContext } from 'react';

export const DockContext = createContext<HTMLElement | null>(null);

export function useDockSlot() {
  return useContext(DockContext);
}
