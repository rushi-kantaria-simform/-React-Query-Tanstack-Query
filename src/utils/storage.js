const TOKEN_KEY = 'expense_claims_token';

/**
 * The same JWT, mirrored into a cookie so Server Components can read it with
 * `cookies()` and prefetch on the server (see app/claims/[id]/page.js).
 * localStorage is invisible to the server, which is why the original app
 * could never render authenticated data during SSR.
 *
 * Not HttpOnly, because client code writes it. That is no new exposure: the
 * same token already sits in localStorage, readable by any script on the
 * page. And the API never reads cookies (it only accepts a Bearer header),
 * so mirroring it here opens no CSRF hole.
 */
export const TOKEN_COOKIE = 'expense_claims_token';

const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

function writeCookie(token) {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = token
    ? `${TOKEN_COOKIE}=${token}; Path=/; SameSite=Lax${secure}`
    : `${TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

/**
 * Reads the auth token from localStorage.
 * @returns {string | null} the stored token, or null if unavailable
 */
export function getToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

/**
 * Persists the auth token to localStorage (and the SSR cookie) and tells
 * subscribers - AuthContext re-reads it through useSyncExternalStore.
 * @param {string} token
 */
export function setToken(token) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_KEY, token);
  writeCookie(token);
  notify();
}

/**
 * Removes the auth token from localStorage and the SSR cookie.
 */
export function removeToken() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
  writeCookie(null);
  notify();
}

/**
 * Re-creates the SSR cookie from localStorage. The cookie is a session
 * cookie, so it is gone after a browser restart while the localStorage
 * token survives; without this the server would stop prefetching.
 */
export function syncTokenCookie() {
  const token = getToken();
  if (token && !document.cookie.split('; ').some((c) => c.startsWith(`${TOKEN_COOKIE}=`))) {
    writeCookie(token);
  }
}

/**
 * Calls `callback` when ANOTHER tab logs in, logs out, or switches user.
 * (The `storage` event never fires in the tab that made the change.)
 * @param {(newToken: string | null) => void} callback
 * @returns {() => void} unsubscribe
 */
export function onTokenChangedInOtherTab(callback) {
  const onStorage = (event) => {
    if (event.key === TOKEN_KEY || event.key === null) callback(event.newValue ?? null);
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

/**
 * Subscribes to token changes for useSyncExternalStore: changes made in this
 * tab (setToken/removeToken) and in other tabs (the `storage` event, which
 * only fires in the tabs that did NOT make the change).
 * @param {() => void} listener
 * @returns {() => void} unsubscribe
 */
export function subscribeToToken(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === TOKEN_KEY || event.key === null) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}
