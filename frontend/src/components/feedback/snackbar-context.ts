import { createContext, useContext } from 'react';

type Notify = (text: string, severity?: 'error' | 'success' | 'info') => void;

export const SnackbarContext = createContext<Notify | null>(null);

export function useSnackbar() {
  const notify = useContext(SnackbarContext);
  if (!notify) throw new Error('SnackbarProvider is required.');
  return notify;
}
