/**
 * Minimal authenticated GET for Server Components.
 *
 * The browser's axios instance can't be reused here: its interceptor reads
 * the token from localStorage (which doesn't exist on the server) and
 * handles 401 by redirecting `window`. The server gets the token from the
 * cookie instead and passes it in explicitly.
 *
 * The result must have exactly the shape the client's queryFn returns (the
 * response JSON body), because the server-fetched data is dehydrated into
 * the same query key the client reads.
 * @param {string} path - e.g. `/claims/123`
 * @param {string} token
 * @returns {Promise<unknown>} the parsed JSON body
 * @throws {Error} on any non-2xx, so prefetchQuery leaves it out of the dehydrated state
 */
export async function serverGet(path, token) {
  const response = await fetch(new URL(path, process.env.NEXT_PUBLIC_API_BASE_URL), {
    headers: { Authorization: `Bearer ${token}` },
    // Per-user data: never let Next's fetch cache share it between requests.
    cache: 'no-store',
    // A slow API must not hold the whole page render hostage; on timeout the
    // client simply fetches it itself.
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    const error = new Error(`GET ${path} failed with ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}
