import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Alert, Button, IconButton, Snackbar } from '@mui/material';
import { X } from 'lucide-react';
import { SnackbarContext, type SnackbarAction } from './snackbar-context';

// Sheets, dialogs and menus, which are all mounted straight into the body.
const openOverlay = 'body > .MuiModal-root:not(.MuiModal-hidden)';

function useOverlayOpen(watch: boolean) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!watch) return;
    const check = () => setOpen(document.querySelector(openOverlay) !== null);
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [watch]);
  return watch && open;
}

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{
    id: number;
    text: string;
    severity: 'error' | 'success' | 'info';
    action?: SnackbarAction;
  } | null>(null);
  const notify = useCallback((text: string, severity: 'error' | 'success' | 'info' = 'success', action?: SnackbarAction) =>
    setMessage((previous) => ({ id: (previous?.id ?? 0) + 1, text, severity, action })), []);
  const close = () => setMessage(null);
  // A message with an action would cover an overlay's own controls, so it waits, with its full time, until the overlay closes.
  const held = useOverlayOpen(!!message?.action);

  return (
    <SnackbarContext.Provider value={notify}>
      {children}
      {message && !held && (
        <Snackbar
          key={message.id}
          open
          // Longer when there is something to press.
          autoHideDuration={message.action ? 6000 : 5000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          onClose={(_, reason) => { if (reason !== 'clickaway') close(); }}
        >
          <Alert severity={message.severity} sx={{ border: 1, borderColor: 'divider', fontWeight: 600, alignItems: 'center' }}
            onClose={message.action ? undefined : close}
            action={message.action && (
              <>
                <Button color="inherit" variant="outlined" onClick={() => { close(); message.action?.onClick(); }}>{message.action.label}</Button>
                <IconButton color="inherit" aria-label="Close" onClick={close} sx={{ ml: 0.5 }}><X /></IconButton>
              </>
            )}>
            {message.text}
          </Alert>
        </Snackbar>
      )}
    </SnackbarContext.Provider>
  );
}
