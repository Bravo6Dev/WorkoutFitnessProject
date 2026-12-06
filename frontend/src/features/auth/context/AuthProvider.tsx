import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getAccount, login, logout, register, type User } from '../../../api/account';
import { ApiError, readToken, saveToken, sessionExpiredEvent } from '../../../api/client';
import { useSnackbar } from '../../../components/feedback/snackbar-context';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(() => Boolean(readToken()));
  const [checkError, setCheckError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const logoutInProgress = useRef(false);
  const notify = useSnackbar();

  useEffect(() => {
    function expire() {
      setUser(null);
      setChecking(false);
      setCheckError('');
    }

    window.addEventListener(sessionExpiredEvent, expire);
    return () => window.removeEventListener(sessionExpiredEvent, expire);
  }, []);

  useEffect(() => {
    const token = readToken();
    if (!token) return;

    const controller = new AbortController();

    void getAccount(controller.signal)
      .then((account) => {
        if (!controller.signal.aborted && token === readToken()) setUser(account);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted && token === readToken()) {
          setCheckError(error instanceof ApiError ? error.message : 'Could not connect. Please try again.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });

    return () => controller.abort();
  }, [attempt]);

  function acceptSession(result: Awaited<ReturnType<typeof login>>) {
    saveToken(result.token);
    setUser(result.user);
  }

  return (
    <AuthContext.Provider value={{
      user,
      checking,
      checkError,
      retry: () => {
        setCheckError('');
        setChecking(true);
        setAttempt((previous) => previous + 1);
      },
      signIn: async (values) => {
        acceptSession(await login(values));
        notify('Logged in.');
      },
      signUp: async (values) => {
        acceptSession(await register(values));
        notify('Your account was created.');
      },
      signOut: async () => {
        if (logoutInProgress.current) return;
        logoutInProgress.current = true;
        setSigningOut(true);
        const token = readToken();
        try {
          await logout();
          if (token === readToken()) {
            saveToken(null);
            setUser(null);
            notify('Logged out.');
          }
        } catch (error) {
          if (!(error instanceof ApiError && error.status === 401)) {
            notify(error instanceof ApiError ? error.message : 'Could not log out. Please try again.', 'error');
          }
        } finally {
          logoutInProgress.current = false;
          setSigningOut(false);
        }
      },
      signingOut,
      updateUser: (account) => setUser((previous) => previous?.id === account.id ? account : previous),
    }}>
      {children}
    </AuthContext.Provider>
  );
}
