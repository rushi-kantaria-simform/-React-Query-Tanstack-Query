# Expense Claims Management — Web (React Query edition)

The Expense Claims frontend with its whole data layer rebuilt on **TanStack Query v5**. Every API call goes through React Query: caching, invalidation, optimistic updates, infinite scroll, server prefetch + hydration, offline persistence, and Zustand for client-only UI state.

`REACT_QUERY_TOPICS.md` maps each of the nine learning topics to the code that covers it, and says how to watch it happen.

## Stack

- Next.js 15 (App Router), JavaScript
- TanStack Query v5:
  - `@tanstack/react-query`
  - `@tanstack/react-query-devtools`
  - `@tanstack/react-query-persist-client`
  - `@tanstack/query-async-storage-persister`
- Zustand (client UI state), React Context (auth actions)
- Ant Design, Axios, SCSS Modules
- `react-error-boundary`

## Running it

| Service | Port | How to start |
|---|---|---|
| `expense-claims-api` | 3000 | `node --env-file=.env src/server.js` |
| `expense-claims-web` (original) | 3001 | `npx next dev -p 3001` |
| **this app** | **3002** | `npm run dev` |

1. Start the API on port 3000.
2. Install and run this app:

   ```bash
   npm install
   npm run dev          # http://localhost:3002
   ```

The API must include the opt-in pagination added alongside this app: `GET /claims?page=&limit=` and `GET /approvals?limit=&cursor=`.

Don't run `next build` while `next dev` is running in this folder. Both write `.next/`, and the dev server then serves 404s for every chunk. Stop dev first, or delete `.next` and restart it afterwards.

## Environment variables

`.env.local` (git-ignored):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

It is used by the browser and by Server Components (server-side prefetch).

## Project structure

```text
src/
├── app/          # App Router pages. claims/[id]/page.js is a Server Component that prefetches
├── api/          # Axios instance, interceptors, one module per API resource
├── components/   # UI. components/common/ holds the query UI (errors, boundary, status, offline)
├── context/      # AuthContext (built on the `me` query), NavigationContext
├── hooks/        # useIsOnline, usePrefetchClaim
├── lib/          # QueryClient (browser + server), persister, server fetch, error helpers
├── providers/    # QueryProvider (persistence, DevTools, offline banner)
├── queries/      # Query keys, queryOptions factories, mutation hooks
├── store/        # Zustand UI store
├── constants/    # API endpoints, app routes, roles
├── utils/        # Token storage (+ SSR cookie), download, formatting
└── styles/       # SCSS variables, mixins, reset, Ant Design overrides
```

## Logging in

Any account from the API works. The dev database's synthetic `bench…@example.com` accounts all use `Password123!`. For example:
- `bench1@example.com` is a claimant.
- `bench100088@example.com` is a level 1 approver.
