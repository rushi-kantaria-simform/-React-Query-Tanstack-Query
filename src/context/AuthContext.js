'use client';

import { createContext, useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { authQueries } from '@/queries/auth.queries';
import { persister } from '@/lib/persister';
import { useUiStore } from '@/store/useUiStore';
import {
  getToken,
  onTokenChangedInOtherTab,
  removeToken,
  setToken,
  subscribeToToken,
  syncTokenCookie,
} from '@/utils/storage';

export const AuthContext = createContext({
  user: null,
  loading: true,
  authenticated: false,
  isLoggingIn: false,
  login: async () => {},
  logout: () => {},
});

// The server (and the hydration render) cannot see localStorage, so there
// the token is `undefined` = "not known yet" - distinct from `null` = "known:
// logged out". useSyncExternalStore renders with this value during
// hydration, then immediately re-renders with the real one, so the server
// HTML and the first client render always agree.
const getServerToken = () => undefined;

/**
 * Auth, rebuilt on React Query (topic 9: integrating with Context).
 *
 * The original provider fetched /me in a useEffect and copied the result
 * into useState. That copy was a second cache nothing could invalidate.
 * Here there is no copy:
 *  - `user`  is read straight from the `me` query, so every component that
 *            needs it shares one cached, deduplicated request;
 *  - `login` is a mutation (pending/error state for free);
 *  - Context only supplies the actions and the derived flags - it is the
 *    wiring, React Query is the state.
 *
 * Session hygiene: the query cache is persisted to localStorage, so it
 * outlives the tab. Every login, logout and cross-tab user switch clears it
 * - otherwise the next person on this browser would see the previous
 * user's claims, or have the previous user's offline changes submitted
 * under their own account.
 * @param {{ children: React.ReactNode }} props
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const token = useSyncExternalStore(subscribeToToken, getToken, getServerToken);

  // Dependent query: only runs once we know a token exists.
  const meQuery = useQuery({ ...authQueries.me(), enabled: Boolean(token) });

  /** Forget everything that belonged to the previous session. */
  const clearSession = useCallback(() => {
    queryClient.cancelQueries();
    queryClient.clear(); // queries AND mutations (incl. paused offline ones)
    persister.removeClient(); // the localStorage copy - don't wait for the throttled save
    useUiStore.getState().resetUi();
  }, [queryClient]);

  const {
    mutateAsync: runLogin,
    isPending: isLoggingIn,
    reset: resetLogin,
  } = useMutation({
    mutationFn: async (credentials) => {
      const { data } = await authApi.login(credentials);
      setToken(data.token);
      try {
        // fetchQuery puts the result in the `me` cache, so the AuthGuard on
        // the page we navigate to finds the user already there.
        return await queryClient.fetchQuery(authQueries.me());
      } catch (error) {
        removeToken();
        throw error;
      }
    },
    // The login form shows "invalid credentials" itself.
    meta: { skipGlobalError: true },
  });

  /**
   * Authenticates, stores the JWT, and loads the profile.
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<object>} the authenticated user
   */
  const login = useCallback(
    async (credentials) => {
      // Clear BEFORE the new token exists: a cache persisted by a session
      // that ended in a 401 (full-page redirect, no logout() call) is wiped
      // here at the latest.
      removeToken();
      clearSession();
      return runLogin(credentials);
    },
    [clearSession, runLogin]
  );

  /** Clears the stored token and every cached trace of the session. */
  const logout = useCallback(() => {
    removeToken();
    clearSession();
    resetLogin();
  }, [clearSession, resetLogin]);

  // The SSR cookie is a session cookie; re-create it after a browser restart.
  useEffect(() => {
    syncTokenCookie();
  }, []);

  // Another tab logged out, or logged in as someone else. The token store
  // already updates `token` (AuthGuard reacts to that); this throws away the
  // cached data that belonged to the old session. On a user SWITCH, a full
  // reload is the only way to be certain no component is still holding the
  // previous user's data in an observer.
  useEffect(
    () =>
      onTokenChangedInOtherTab((newToken) => {
        clearSession();
        if (newToken) window.location.reload();
      }),
    [clearSession]
  );

  const user = token ? (meQuery.data ?? null) : null;
  // Loading while the token is still unknown (SSR/hydration), and while a
  // known token's profile has never been loaded. `isPending` stays true while
  // the persisted cache is being restored, too.
  const loading = token === undefined || (Boolean(token) && meQuery.isPending);

  const value = useMemo(
    () => ({
      user,
      loading,
      authenticated: Boolean(user),
      isLoggingIn,
      login,
      logout,
    }),
    [user, loading, isLoggingIn, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
