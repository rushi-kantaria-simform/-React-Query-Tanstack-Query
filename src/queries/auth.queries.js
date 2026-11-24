import { queryOptions } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { authKeys } from './keys';

export const authQueries = {
  /**
   * The signed-in user. Read by AuthContext, the Header, every RoleGate and
   * every dashboard greeting - yet it is fetched ONCE: concurrent observers
   * of the same key share one in-flight request (deduplication), and for the
   * next 5 minutes every new observer is served from cache.
   */
  me: () =>
    queryOptions({
      queryKey: authKeys.me(),
      queryFn: ({ signal }) => authApi.me({ signal }).then((response) => response.data),
      staleTime: 5 * 60 * 1000,
      meta: { label: 'your profile' },
    }),
};
