# React Query / TanStack Query — topic map

Where each of the nine learning topics lives in this app, and how to watch it happen.

**Before you start:**

- Run the app (see `README.md`).
- Open the **React Query DevTools** with the flower button at the bottom-left. Every query's key, status, data and staleness is visible there.
- In development, list pages also show a small status badge (`status`, `fetchStatus`, `fresh`/`stale`).

---

## 1. Foundations of server state and the query lifecycle

**Concepts covered:**
- Server state vs client state.
- `useQuery` replaces `useState` + `useEffect` + `ignore` flags. The five hand-rolled hooks in the original `src/hooks/` were deleted.
- `status` (pending/error/success) vs `fetchStatus` (fetching/paused/idle).
- `isPending` (no data yet) vs `isFetching` (any request in flight).
- The lifecycle: fresh → stale → inactive → garbage-collected.

| Where | What to look at |
|---|---|
| `src/providers/QueryProvider.jsx` | The provider, which wraps the whole app in `src/app/layout.js`. |
| `src/lib/queryClient.js` | `getQueryClient()`: one client per browser tab, a fresh one per server request. |
| `src/components/common/QueryStatusBadge.jsx` | Explains the two status fields; rendered on My Claims and Pending Approvals. |
| `src/app/claims/page.js` | `isPending` → skeleton, `isFetching` → background-refresh spinner. |

**See it:**
1. Open My Claims and watch the badge go `pending/fetching` → `success/idle`.
2. After 30 s it flips to `stale`.
3. Switch tabs and come back: `fetching` again (refetch on window focus).

## 2. Declarative data fetching and query execution control

**Concepts covered:** `enabled` (dependent queries), `useQueries` with `combine`, `useSuspenseQueries`, `refetchInterval` (and a function form of it), `refetchIntervalInBackground`, AbortSignal cancellation, manual `refetch()`.

| Where | What |
|---|---|
| `src/context/AuthContext.js` | `me` query with `enabled: Boolean(token)`. |
| `src/app/claims/[id]/ClaimDetailView.jsx` | Receipts `enabled` only once the claim loaded. |
| `src/app/claims/[id]/edit/page.js` | `useQueries` + `combine` (parallel), `staleTime: 0`, `isFetchedAfterMount`. |
| `src/app/approver/approvals/[id]/page.js` | `useSuspenseQueries`: no loading/error code in the component. |
| `src/app/approver/approvals/page.js` | Polling every 30 s, toggled from Zustand, and paused when more than 3 pages are loaded. |
| `src/api/*.api.js` | Every GET accepts `{ signal }`, so a cancelled query aborts its HTTP request. |

**See it:** on Pending Approvals, leave auto-refresh on and watch DevTools. The queue refetches every 30 s while the tab is visible, and stops when it isn't.

## 3. Query keys, cache strategy, manual cache control and DevTools

**Concepts covered:**
- Hierarchical key factories, and partial-key matching in `invalidateQueries`.
- `staleTime` / `gcTime` per resource.
- Manual cache calls: `setQueryData`, `getQueriesData`, `setQueriesData`, `cancelQueries`, `prefetchQuery`, `fetchQuery`, `clear()`.
- DevTools.

| Where | What |
|---|---|
| `src/queries/keys.js` | All keys, and why a missing key part means page 2 is served from page 1's slot. |
| `src/queries/*.queries.js` | `queryOptions()` / `infiniteQueryOptions()`, one per resource, each with its cache policy. Profile: 5 min. Dashboard: 60 s. Queue: 0 + polling. Default: 30 s. |
| `src/lib/queryClient.js` | Global defaults; `gcTime ≥ persist maxAge` and why. |
| `src/queries/claims.mutations.js` → `useEditClaim` | `setQueryData` (no stale REJECTED flash) + `invalidateQueries({ refetchType: 'none' })`. |
| `src/context/AuthContext.js` → `clearSession` | `cancelQueries` + `clear()` on login and logout. |

**See it:**
1. Edit a rejected claim and save. The detail page shows `PENDING_L1` instantly, with no flash of the old status.
2. In DevTools, `['claims','detail',id]` is marked stale and refetches in the background.

## 4. Mutations, invalidation and data synchronisation

**Concepts covered:**
- `useMutation` for every write.
- `mutate` per-call callbacks vs hook-level callbacks.
- Invalidation after writes.
- **Optimistic updates with rollback.**
- Optimistic UI from `variables` / `useMutationState`.
- Refetch on focus and reconnect.
- Cross-tab session sync.

| Where | What |
|---|---|
| `src/queries/approvals.mutations.js` | Approve/reject: the claim is removed from every cached queue shape in `onMutate`, rolled back in `onError`, and everything is invalidated in `onSettled`. |
| `src/components/approval/ApprovalPanel.jsx` | A **409** (another approver decided first) gets a specific message. |
| `src/queries/claims.mutations.js` → `useUploadReceipt` | `onSettled` *returns* the invalidation, so the pending row and the real row swap in one render. |
| `src/app/claims/[id]/ClaimDetailView.jsx` | `useMutationState` draws "Uploading…" rows from the mutation's `variables`. |
| `src/lib/queryClient.js` | `setMutationDefaults` for create-claim (invalidates lists + dashboard). |
| `src/context/AuthContext.js` | A login or logout in another tab clears this tab's cache (`storage` event). |

**See it:**
1. Open the same pending claim in two tabs as approvers.
2. Approve it in the first tab.
3. Approve it in the second tab. You get "already reviewed — showing its latest status", the queue rolls back, then refetches.

## 5. Pagination, infinite queries and request optimisation

**Concepts covered:**
- Server-side numbered pages with `placeholderData: keepPreviousData`, and next-page prefetch.
- A filter held in client state and carried in the key.
- `useInfiniteQuery` with a **keyset cursor**, `getNextPageParam`, and IntersectionObserver auto-load.
- Request deduplication.
- `select` for derived data.

| Where | What |
|---|---|
| `src/app/claims/page.js` | Page, size and status (from Zustand) are in the key. Page N+1 is prefetched. The page is clamped when the list shrinks. |
| `src/app/approver/approvals/page.js` | Infinite queue: load more, auto-load, and the "all caught up" state. |
| `src/queries/approvals.queries.js` | Why the queue uses a cursor (API: `GET /approvals?limit=&cursor=`). |
| `src/app/dashboard/page.js` | `select: selectDashboardStats` replaces four `useMemo`s and re-renders only when the derived values change. |
| `src/app/approver/dashboard/page.js` | The 5-row preview is one small API page (`?limit=5`), not the whole queue sliced in the browser. |
| `src/components/layout/SidebarShell.module.scss` | `overflow-anchor: none`. Without it, one scroll loaded the entire 40,000-claim queue (found by testing). |

**See it:**
1. On My Claims, set the page size to 5. DevTools shows `page: 2` already cached before you click it.
2. On Pending Approvals, scroll down: the next page arrives with `cursor=…`.

## 6. Error handling, performance optimisation and customisation

**Concepts covered:**
- Retry policy: never retry 4xx; retry 5xx/network errors twice with backoff.
- A global `QueryCache.onError` that toasts **background** failures only.
- A global `MutationCache.onError` with `meta.errorMessage` / `meta.skipGlobalError`.
- Inline first-load errors with Retry.
- `QueryErrorResetBoundary` + `react-error-boundary`.
- `select` and structural sharing.
- `useIsFetching` / `useIsMutating`.

| Where | What |
|---|---|
| `src/lib/queryClient.js` | Retry, global handlers, defaults. |
| `src/lib/errors.js` | `isRetryable`, `getErrorMessage`. |
| `src/components/common/QueryError.jsx` | Inline first-load error. |
| `src/components/common/QueryErrorBoundary.jsx` | Why `reset` is needed for "Try again" to really refetch. |
| `src/components/common/SyncIndicator.jsx` | Global "Syncing" pill in the header. |

**See it:**
1. Open `/approver/approvals/00000000-0000-0000-0000-000000000000`. You get the error boundary, exactly one request (a 404 isn't retried), and a "Try again" that really refetches.
2. Stop the API while a page is open, then refocus the tab. The cached data stays, and a toast says the refresh failed.

## 7. Prefetching, hydration and Next.js integration

**Concepts covered:**
- Prefetch on hover/focus.
- Server Component prefetch + `dehydrate` + `<HydrationBoundary>`.
- A per-request server QueryClient.
- Next 15 async `params` / `cookies()`.
- Why a suspense query must not render during SSR.

| Where | What |
|---|---|
| `src/hooks/usePrefetchClaim.js` | Used by the View buttons in all three tables. |
| `src/app/claims/[id]/page.js` | **Server Component**: reads the token cookie and prefetches the claim + receipts on the server. |
| `src/lib/serverQueryClient.js` | `cache()` = one QueryClient per request, never shared between users. |
| `src/lib/serverApi.js` | Server fetch with the cookie token; same data shape as the client's queryFn. |
| `src/utils/storage.js` | The JWT mirrored into a cookie so the server can read it, and why that's no new exposure. |

**See it:**
1. Open a claim from My Claims, then reload the page.
2. View the page source: the claim is in the HTML.
3. DevTools Network shows **no** request for that claim. Hovering a View button fetches before you click.

## 8. Persistence and offline resilience

**Concepts covered:**
- `PersistQueryClientProvider` + the async storage persister (localStorage), `maxAge`, `buster`.
- Which queries and mutations get persisted.
- Paused mutations that resume after a reload.
- `onlineManager`.
- Clearing the persisted cache on logout, login and 401.

| Where | What |
|---|---|
| `src/providers/QueryProvider.jsx` | Persist options, `shouldDehydrateMutation`, and `resumePausedMutations` (only while logged in). |
| `src/lib/persister.js` | Persister, key, `maxAge`, `buster`. |
| `src/app/claims/create/page.js` | "You're offline — this claim is saved on this device" (`isPaused`). |
| `src/components/common/OfflineBanner.jsx` | Live count of waiting changes (`useMutationState`). |
| `src/api/interceptors.js` | A 401 wipes the persisted cache before the full-page redirect. |

**See it:**
1. Set DevTools → Network → **Offline**.
2. Create a claim. The button changes to "Waiting for connection…" and the banner counts 1 change.
3. Reload the page, then go back online. The claim is submitted **once**.

## 9. Integration with other state management (Zustand + Context)

**Concepts covered:**
- React Query owns server state.
- Zustand owns client-only UI state, with persisted preferences and `skipHydration` for SSR.
- Context provides actions and wiring.
- Zustand values feed query **keys** and **options**.
- Server data is never copied into a store.

| Where | What |
|---|---|
| `src/store/useUiStore.js` | The rule, written out; `partialize`; `resetUi` on logout. |
| `src/context/AuthContext.js` | `user` comes from the `me` query (no `useState` copy); `login` is a mutation; `useSyncExternalStore` for the token. |
| `src/app/claims/page.js` | `useShallow` selector; page, size and filter → query key. |
| `src/app/approver/approvals/page.js` | `approvalsAutoRefresh` → `refetchInterval`. |

**See it:**
1. Change the page size on My Claims and reload. The size survives (persisted preference); the page number doesn't (session state).
2. Log out and log back in. Everything resets.

---

## API changes this app relies on (in `expense-claims-api`)

Opt-in pagination. Without these params, both endpoints still return the original bare arrays.

| Request | Response |
|---|---|
| `GET /claims?page=&limit=&status=` | `{ data, pagination: { page, limit, total, totalPages } }` |
| `GET /approvals?limit=&cursor=` | `{ data, nextCursor }`. Keyset on `(createdAt, id)`, so claims decided between page loads are never skipped. |
