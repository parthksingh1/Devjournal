/**
 * context/AuthContext.jsx — global authentication state.
 *
 * WHY CONTEXT (not prop drilling):
 *   The user object is needed in dozens of places (Navbar, Dashboard, forms).
 *   Passing it through props from App would be miserable.
 *
 * WHAT'S IN HERE:
 *   - `user`: the current user object, or null if logged out.
 *   - `loading`: true while we're checking the token on first load.
 *   - `login(credentials)`, `register(data)`, `logout()`.
 *
 * On mount, we check for a token in localStorage. If we have one, we call
 * /auth/me to get the current user. If that fails, we treat it as logged out.
 */

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../api/auth';
import { getToken, setToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user } = await authApi.me();
        if (!cancelled) setUser(user);
      } catch {
        setToken(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { user, token } = await authApi.login(credentials);
    setToken(token);
    setUser(user);
    return user;
  }, []);

  const register = useCallback(async (data) => {
    const { user, token } = await authApi.register(data);
    setToken(token);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = { user, loading, login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * useAuth — call this from any component to read/change auth state.
 * Throws a clear error if used outside AuthProvider (a common bug).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
