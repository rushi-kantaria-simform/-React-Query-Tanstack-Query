'use client';

import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { Button, Segmented, Space } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import AppLayout from '@/components/layout/AppLayout';
import ClaimTable from '@/components/claim/ClaimTable';
import PageHeader from '@/components/ui/PageHeader';
import SectionCard from '@/components/ui/SectionCard';
import QueryError from '@/components/common/QueryError';
import QueryStatusBadge from '@/components/common/QueryStatusBadge';
import { useNavigation } from '@/context';
import { claimQueries } from '@/queries/claims.queries';
import { useUiStore } from '@/store/useUiStore';
import { APP_ROUTES } from '@/constants/routes';
import styles from './Claims.module.scss';

const STATUS_FILTERS = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending L1', value: 'PENDING_L1' },
  { label: 'Pending L2', value: 'PENDING_L2' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
];

/**
 * Lists the current claimant's claims, one server-side page at a time
 * (topic 5: pagination).
 *
 * Where each piece of state lives:
 *  - page / page size / status filter -> Zustand (client state)
 *  - the rows and the total           -> React Query (server state)
 * The Zustand values are part of the query KEY, so changing any of them is
 * what moves React Query to a different cache entry - no effect, no
 * manual fetch call.
 */
export default function ClaimsPage() {
  // Data hooks live in the child, INSIDE the layout's AuthGuard, so no
  // query fires before the user (and their role) is known.
  return (
    <AppLayout>
      <Claims />
    </AppLayout>
  );
}

function Claims() {
  const { navigate, pendingPath } = useNavigation();
  const queryClient = useQueryClient();

  // useShallow: re-render only when one of these values changes, not on
  // every unrelated store update.
  const { page, pageSize, status, setPage, setPageSize, setStatus } = useUiStore(
    useShallow((state) => ({
      page: state.claimsPage,
      pageSize: state.claimsPageSize,
      status: state.claimsStatus,
      setPage: state.setClaimsPage,
      setPageSize: state.setClaimsPageSize,
      setStatus: state.setClaimsStatus,
    }))
  );

  const claimsQuery = useQuery(claimQueries.page({ page, limit: pageSize, status }));
  const { data, error, isPending, isError, isFetching, isPlaceholderData, refetch } = claimsQuery;
  const total = data?.pagination.total ?? 0;
  const totalPages = data?.pagination.totalPages ?? 0;

  // Request optimisation: while you read page N, quietly fetch page N+1 so
  // clicking "next" is instant. Skipped while the current page is still a
  // placeholder - its totals belong to the previous key.
  useEffect(() => {
    if (isPlaceholderData || page >= totalPages) return;
    queryClient.prefetchQuery(claimQueries.page({ page: page + 1, limit: pageSize, status }));
  }, [queryClient, page, pageSize, status, totalPages, isPlaceholderData]);

  // The list can shrink under you (e.g. claims resubmitted in another tab
  // leave the Rejected filter). If the current page no longer exists, step
  // back to the last one instead of showing an empty table.
  useEffect(() => {
    if (!isPlaceholderData && totalPages > 0 && page > totalPages) setPage(totalPages);
  }, [isPlaceholderData, page, totalPages, setPage]);

  return (
    <div className={styles.page}>
      <PageHeader
        title="My Claims"
        subtitle="Every expense claim you have submitted."
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            loading={pendingPath === APP_ROUTES.CLAIMS_CREATE}
            onClick={() => navigate(APP_ROUTES.CLAIMS_CREATE)}
          >
            Create New Claim
          </Button>
        }
      />
      <SectionCard
        padded={false}
        title={
          <Segmented
            options={STATUS_FILTERS}
            value={status ?? 'ALL'}
            onChange={(value) => setStatus(value === 'ALL' ? null : value)}
          />
        }
        extra={
          <Space wrap>
            <QueryStatusBadge query={claimsQuery} />
            {/* Manual refetch: bypasses staleTime and always hits the API. */}
            <Button
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
              loading={isFetching && !isPending}
            >
              Refresh
            </Button>
          </Space>
        }
      >
        {isError && !data ? (
          <QueryError
            error={error}
            title="Failed to load claims"
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        ) : (
          <ClaimTable
            claims={data?.data ?? []}
            // First load: no rows yet. Page change: the previous page stays
            // visible (placeholderData) under a spinner until the new one lands.
            loading={isPending || (isFetching && isPlaceholderData)}
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              pageSizeOptions: [5, 10, 20, 50],
              showTotal: (count, [from, to]) => `${from}-${to} of ${count}`,
              onChange: (nextPage, nextPageSize) =>
                nextPageSize !== pageSize ? setPageSize(nextPageSize) : setPage(nextPage),
            }}
          />
        )}
      </SectionCard>
    </div>
  );
}
