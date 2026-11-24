import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Client-only UI state, in Zustand.
 *
 * The rule this app follows (topic 9 - integrating with other state):
 *
 *   React Query  owns SERVER state - anything the API is the source of truth
 *                for (claims, receipts, the queue, the current user).
 *   Zustand      owns CLIENT state - things only this browser knows about:
 *                which page of My Claims you're on, your page size, your
 *                status filter, whether the queue auto-refreshes.
 *   Context      provides app-wide ACTIONS and wiring (AuthContext's
 *                login/logout), with no server data copied into it.
 *
 * Server data must never be copied into this store. A copy is a second
 * cache that nothing invalidates: it goes stale the moment someone else
 * approves a claim, and you're back to hand-syncing state - the exact
 * problem React Query exists to remove.
 *
 * The two meet through query KEYS: the claims page reads `claimsPage`,
 * `claimsPageSize` and `claimsStatus` from here and puts them in its key,
 * so changing a filter here IS what makes React Query fetch the new page.
 */

const DEFAULT_UI = {
  claimsPage: 1,
  claimsPageSize: 10,
  claimsStatus: null,
  approvalsAutoRefresh: true,
};

export const useUiStore = create(
  persist(
    (set) => ({
      ...DEFAULT_UI,

      setClaimsPage: (claimsPage) => set({ claimsPage }),
      // A different page size or filter changes what "page 3" means, so both
      // jump back to page 1 rather than landing on a page that may not exist.
      setClaimsPageSize: (claimsPageSize) => set({ claimsPageSize, claimsPage: 1 }),
      setClaimsStatus: (claimsStatus) => set({ claimsStatus: claimsStatus ?? null, claimsPage: 1 }),
      setApprovalsAutoRefresh: (approvalsAutoRefresh) => set({ approvalsAutoRefresh }),

      /** Called on logout, so the next user doesn't inherit page 7 of someone else's filter. */
      resetUi: () => set(DEFAULT_UI),
    }),
    {
      name: 'expense_claims_ui',
      storage: createJSONStorage(() => localStorage),
      // Only real preferences survive a reload; where you were in a list doesn't.
      partialize: (state) => ({
        claimsPageSize: state.claimsPageSize,
        approvalsAutoRefresh: state.approvalsAutoRefresh,
      }),
      // Rehydrated by QueryProvider in an effect, AFTER React hydration.
      // Rehydrating synchronously at module load would give the first client
      // render different values than the server rendered - a hydration
      // mismatch.
      skipHydration: true,
    }
  )
);
