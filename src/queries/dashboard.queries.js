import { queryOptions } from '@tanstack/react-query';
import { dashboardApi } from '@/api/dashboard.api';
import { dashboardKeys } from './keys';

export const dashboardQueries = {
  /**
   * The role-aware summary (GET /dashboard answers differently per role).
   * One key is enough: the whole cache is cleared on every login/logout, so
   * a cached summary can never belong to a different user or role.
   *
   * These are aggregate counts that move slowly and are expensive on the
   * API (they scan the claims table), so they stay fresh for a minute.
   */
  summary: () =>
    queryOptions({
      queryKey: dashboardKeys.all,
      queryFn: ({ signal }) =>
        dashboardApi.getDashboard({ signal }).then((response) => response.data),
      staleTime: 60 * 1000,
      meta: { label: 'the dashboard' },
    }),
};
