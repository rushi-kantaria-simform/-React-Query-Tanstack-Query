'use client';

import { useEffect } from 'react';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { getQueryClient } from '@/lib/queryClient';
import { CACHE_BUSTER, PERSIST_MAX_AGE, persister } from '@/lib/persister';
import { useUiStore } from '@/store/useUiStore';
import { getToken } from '@/utils/storage';
import OfflineBanner from '@/components/common/OfflineBanner';

const persistOptions = {
  persister,
  maxAge: PERSIST_MAX_AGE,
  buster: CACHE_BUSTER,
  dehydrateOptions: {
    // Only successful data is worth restoring; a persisted error or a
    // half-finished fetch would just be wrong on the next load.
    shouldDehydrateQuery: (query) => query.state.status === 'success',
    // Only paused mutations that can be resumed after a reload - i.e. ones
    // with setMutationDefaults (create-claim). A paused receipt upload holds
    // a File, which can't survive JSON serialisation, and has no defaults
    // to resume with, so persisting it would only produce a broken retry.
    shouldDehydrateMutation: (mutation) =>
      mutation.state.isPaused && Boolean(mutation.options.meta?.persistWhenPaused),
  },
};

/**
 * Provides the QueryClient to the app, persisted to localStorage.
 *
 * PersistQueryClientProvider = QueryClientProvider + persistence: on mount
 * it restores the last saved cache (so a reload shows data instantly, even
 * offline), then keeps saving changes. While it restores, `useIsRestoring()`
 * is true and queries hold off fetching, so restored data isn't raced by a
 * fetch that could have been skipped.
 * @param {{ children: React.ReactNode }} props
 */
export default function QueryProvider({ children }) {
  const queryClient = getQueryClient();

  // See useUiStore's `skipHydration` - restore Zustand prefs after React hydration.
  useEffect(() => {
    useUiStore.persist.rehydrate();
  }, []);

  /**
   * Runs once the persisted cache is restored. Resumes claims that were
   * submitted while offline - unless nobody is logged in any more. A paused
   * mutation is replayed with whatever token is current, so replaying it
   * after a logout would send it without a token (401) - or, worse, as the
   * NEXT user who logs in.
   */
  const handleRestored = () => {
    if (!getToken()) {
      queryClient.clear();
      return undefined;
    }
    return queryClient.resumePausedMutations();
  };

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      onSuccess={handleRestored}
    >
      <OfflineBanner />
      {children}
      {/* Tree-shaken out of production builds automatically. */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
    </PersistQueryClientProvider>
  );
}
