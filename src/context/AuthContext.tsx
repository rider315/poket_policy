import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import {signIn as signInRequest} from '../api/mockApi';
import type {User} from '../types';

/**
 * Holds the signed-in user for the whole app.
 *
 * The session lives in memory only. Nothing is written to disk, so signing out
 * (or killing the app) leaves no trace of the previous session behind.
 */

interface AuthContextValue {
  user: User | null;
  isSigningIn: boolean;
  error: string | null;
  /** Resolves `true` when the credentials were accepted. */
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = useCallback(async (email: string, password: string) => {
    setIsSigningIn(true);
    setError(null);
    try {
      const signedInUser = await signInRequest(email, password);
      setUser(signedInUser);
      return true;
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to sign in just now.',
      );
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({user, isSigningIn, error, signIn, signOut, clearError}),
    [user, isSigningIn, error, signIn, signOut, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
