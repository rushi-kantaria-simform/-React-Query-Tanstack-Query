import { MutationCache, QueryCache, QueryClient, isServer } from '@tanstack/react-query';
import { message } from 'antd';
import { claimApi } from '@/api/claim.api';
import { claimKeys, dashboardKeys, mutationKeys } from '@/queries/keys';
import { PERSIST_MAX_AGE } from '@/lib/persister';
import { getErrorMessage, isRetryable } from '@/lib/errors';

/**
 * Builds the QueryClient - the cache plus every default in one place, so
 * individual queries only state what is different about them.
 */
function makeQueryClient() {
  const queryClient = new QueryClient({
    /*
     * Global error handling, part 1: queries.
     *
     * Only BACKGROUND refetch failures are toasted here - the query already
     * has data on screen, so the page renders normally and the user would
     * otherwise never learn that what they are looking at is now stale.
     * A FIRST-load failure has no data to show, so the page itself renders
     * an inline error (with a Retry button); toasting it as well would
     * report the same failure twice.
     */
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (isServer || query.state.data === undefined || query.meta?.silent) return;
        message.error(
          `Couldn't refresh ${query.meta?.label ?? 'data'}: ${getErrorMessage(error, 'network error')}`
        );
      },
    }),

    /*
     * Global error handling, part 2: mutations. Every failed mutation gets a
     * toast by default, using `meta.errorMessage` as the fallback text. A
     * mutation whose page shows its own error (login, review conflicts, the
     * export's blob errors) opts out with `meta: { skipGlobalError: true }`.
     */
    mutationCache: new MutationCache({
      onError: (error, _variables, _onMutateResult, mutation) => {
        if (mutation.meta?.skipGlobalError) return;
        message.error(getErrorMessage(error, mutation.meta?.errorMessage));
      },
    }),

    defaultOptions: {
      queries: {
        /*
         * Cache strategy defaults. `staleTime` = how long fetched data counts
         * as fresh: a fresh query is served from cache with no request at
         * all. 0 (the library default) would refetch on every mount, which
         * for this app means every navigation. Queries that need fresher or
         * older data override this per query (see src/queries/*.queries.js).
         */
        staleTime: 30 * 1000,
        /*
         * `gcTime` = how long an UNUSED query stays in memory before garbage
         * collection. It must be >= the persister's maxAge, or queries are
         * collected (and dropped from the persisted copy) before they could
         * ever be restored.
         */
        gcTime: PERSIST_MAX_AGE,
        /* Retry 5xx/network errors twice (with exponential backoff); never 4xx. */
        retry: (failureCount, error) => isRetryable(error) && failureCount < 2,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
      },
      mutations: {
        // Mutations are not idempotent here (a retried POST /claims makes a
        // second claim), so they are never retried automatically.
        retry: 0,
      },
    },
  });

  /*
   * Mutation defaults for create-claim. A claim submitted while offline is
   * PAUSED - its request never leaves the browser - and the persister saves
   * it to localStorage. After a reload, the restored mutation has only its
   * key and variables (functions cannot be serialised), so the mutationFn
   * and the cache updates MUST live here, registered before restore, for
   * `resumePausedMutations()` to know how to send it.
   *
   * Component-specific reactions (toast, navigation) go in the callbacks
   * passed to `mutate()` instead - they only run if the component that
   * started the mutation is still mounted when it settles.
   */
  queryClient.setMutationDefaults(mutationKeys.createClaim, {
    mutationFn: (payload) => claimApi.createClaim(payload).then((response) => response.data),
    // persistWhenPaused: read by the persister's shouldDehydrateMutation
    // (providers/QueryProvider.jsx). Only mutations with defaults like these
    // can be resumed after a reload, so only they are persisted.
    meta: { errorMessage: 'Failed to submit claim', persistWhenPaused: true },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: claimKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });

  return queryClient;
}

let browserQueryClient;

/**
 * The browser gets ONE QueryClient for the life of the tab - creating a new
 * one on a re-render would throw the whole cache away. (On the server a
 * fresh client per request is mandatory, so one user's data can never leak
 * into another user's render; see lib/serverQueryClient.js.)
 *
 * Deliberately not `useState(() => new QueryClient())`: if React suspends
 * during the first render and discards that state, a useState-held client
 * would be recreated and its cache lost.
 * @returns {QueryClient}
 */
export function getQueryClient() {
  if (isServer) return makeQueryClient();
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}
