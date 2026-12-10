import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setUnauthorizedHandler, type Session } from '../lib/api';
import { sessionStore } from '../lib/session';
import type { User } from '../lib/types';

interface AuthState {
  user: User | null;
  isAdmin: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => sessionStore.load()?.user ?? null);

  const startSession = useCallback((session: Session, remember: boolean) => {
    sessionStore.save(session, remember);
    setUser(session.user);
  }, []);

  const logout = useCallback(() => {
    sessionStore.clear();
    setUser(null);
  }, []);

  // An expired or revoked token anywhere in the app logs the user out.
  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      isAdmin: user?.role === 'ADMIN',
      login: async (email, password, remember = true) => startSession(await api.login(email, password), remember),
      register: async (name, email, password, remember = true) =>
        startSession(await api.register(name, email, password), remember),
      logout,
    }),
    [user, startSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
