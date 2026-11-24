import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { cookies } from 'next/headers';
import { getServerQueryClient } from '@/lib/serverQueryClient';
import { serverGet } from '@/lib/serverApi';
import { claimKeys } from '@/queries/keys';
import { TOKEN_COOKIE } from '@/utils/storage';
import ClaimDetailView from './ClaimDetailView';

/**
 * Claim detail - a SERVER Component that prefetches its data (topic 7:
 * prefetching, hydration and Next.js integration).
 *
 * Without this, the browser has to: download the JS -> hydrate -> run the
 * auth check -> only THEN start fetching the claim and its receipts. Here
 * the server fetches both in parallel while it renders, serialises the
 * cache with `dehydrate()`, and <HydrationBoundary> pours that into the
 * browser's QueryClient. When ClaimDetailView calls useQuery with the same
 * keys, the data is already there - no request, no spinner.
 *
 * Auth: the server can't read localStorage, so it uses the cookie copy of
 * the JWT (utils/storage.js). No cookie, an expired token, or the API
 * down -> the prefetch fails quietly, failed queries are not dehydrated,
 * and the client simply fetches as it would have anyway. A prefetch is an
 * optimisation, never a requirement.
 *
 * Reading cookies() makes this route dynamic (rendered per request), which
 * is required anyway - the data is per-user.
 * @param {{ params: Promise<{ id: string }> }} props - a Promise in Next 15
 */
export default async function ClaimDetailPage({ params }) {
  const { id } = await params;
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const queryClient = getServerQueryClient();

  if (token) {
    // prefetchQuery never throws. The keys MUST be the ones the client
    // reads (claimKeys), and the data must have the same shape its queryFn
    // returns, or the client would refetch / render the wrong thing.
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: claimKeys.detail(id),
        queryFn: () => serverGet(`/claims/${encodeURIComponent(id)}`, token),
      }),
      queryClient.prefetchQuery({
        queryKey: claimKeys.receipts(id),
        queryFn: () => serverGet(`/claims/${encodeURIComponent(id)}/receipts`, token),
      }),
    ]);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ClaimDetailView id={id} />
    </HydrationBoundary>
  );
}
