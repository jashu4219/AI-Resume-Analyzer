import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { fetchCurrentUser, loginUser, registerUser } from '../lib/api.js';
import { clearToken, getToken, onUnauthorized, setToken } from '../lib/session.js';

export const AuthContext = createContext(null);

/**
 * Holds the authenticated user for the whole app.
 *
 * The token is the source of truth for *being* signed in; the user object is
 * always re-fetched from the server rather than persisted alongside it. Caching
 * the user in localStorage would let a stale name, role or deleted account
 * linger in the UI long after the server disagreed.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  /**
   * True until we know whether the stored token is valid.
   *
   * This flag is what stops the classic bug where refreshing on a protected
   * page bounces the user to /login: on the first render there is a token but
   * no user yet, and without this the route guard would read that as
   * "logged out".
   */
  const [initializing, setInitializing] = useState(true);

  /** Validate any stored token exactly once, on mount. */
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!getToken()) {
        if (!cancelled) setInitializing(false);
        return;
      }

      try {
        const response = await fetchCurrentUser();
        if (!cancelled) setUser(response.data.user);
      } catch (error) {
        /**
         * Only discard the token when the server actually rejected it.
         *
         * A 401 means expired, forged or orphaned — the interceptor has already
         * cleared it. But a timeout or an unreachable API says nothing about
         * whether the token is valid, and throwing it away there would sign
         * people out every time the backend restarted. In that case we keep the
         * credential and simply fail to hydrate; the next load retries.
         */
        if (error.status === 401) {
          clearToken();
        }

        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * The API layer calls this when the server rejects our token mid-session, so
   * a revoked session collapses the UI immediately instead of on next reload.
   */
  useEffect(() => onUnauthorized(() => setUser(null)), []);

  const login = useCallback(async ({ email, password }) => {
    const response = await loginUser({ email, password });
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const response = await registerUser({ name, email, password });
    // Registration signs the user straight in — no second round trip.
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, initializing, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
