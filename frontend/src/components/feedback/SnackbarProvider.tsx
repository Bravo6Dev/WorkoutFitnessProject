import { useState, type ReactNode } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { SnackbarContext } from './snackbar-context';

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{
    id: number;
    text: string;
    severity: 'error' | 'success' | 'info';
  } | null>(null);

  return (
    <SnackbarContext.Provider value={(text, severity = 'success') =>
      setMessage((previous) => ({ id: (previous?.id ?? 0) + 1, text, severity }))
    }>
      {children}
      {message && (
        <Snackbar
          key={message.id}
          open
          autoHideDuration={5000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          onClose={(_, reason) => { if (reason !== 'clickaway') setMessage(null); }}
        >
          <Alert severity={message.severity} sx={{ border: 1, borderColor: 'divider', fontWeight: 600 }} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        </Snackbar>
      )}
    </SnackbarContext.Provider>
  );
}
