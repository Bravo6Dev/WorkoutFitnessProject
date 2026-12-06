import { createContext, useContext } from 'react';
import type { Credentials, Registration, User } from '../../../api/account';

interface AuthContextValue {
  user: User | null;
  checking: boolean;
  checkError: string;
  retry: () => void;
  signIn: (values: Credentials) => Promise<void>;
  signUp: (values: Registration) => Promise<void>;
  signOut: () => Promise<void>;
  signingOut: boolean;
  updateUser: (user: User) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('AuthProvider is required.');
  return auth;
}
