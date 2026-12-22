import { createContext, useContext } from 'react';

export interface SnackbarAction {
  label: string;
  onClick: () => void;
}

type Notify = (text: string, severity?: 'error' | 'success' | 'info', action?: SnackbarAction) => void;

export const SnackbarContext = createContext<Notify | null>(null);

export function useSnackbar() {
  const notify = useContext(SnackbarContext);
  if (!notify) throw new Error('SnackbarProvider is required.');
  return notify;
}
