import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';

/** localStorage key the whole dehydrated cache is written under. */
export const PERSIST_KEY = 'expense_claims_rq_cache';

/** Persisted caches older than this are discarded on restore. */
export const PERSIST_MAX_AGE = 1000 * 60 * 60 * 24; // 24h

/**
 * Bump this whenever a cached response shape changes (e.g. an API field is
 * renamed). A cache persisted under a different buster is thrown away on
 * restore instead of feeding old-shaped data to new code.
 */
export const CACHE_BUSTER = 'v1';

/**
 * Writes the React Query cache to localStorage (throttled to once a second)
 * and reads it back on startup. The "async" persister also works with a
 * synchronous storage like localStorage; the old sync-only persister
 * package is deprecated in favour of this one.
 *
 * `storage: undefined` on the server makes this a no-op persister, so the
 * same module is safe to import during SSR.
 */
export const persister = createAsyncStoragePersister({
  storage: typeof window === 'undefined' ? undefined : window.localStorage,
  key: PERSIST_KEY,
  throttleTime: 1000,
});
