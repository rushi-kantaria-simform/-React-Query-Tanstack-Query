'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Button, Space, Switch, Typography } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import ApproverLayout from '@/components/layout/ApproverLayout';
import ApprovalTable from '@/components/approval/ApprovalTable';
import PageHeader from '@/components/ui/PageHeader';
import SectionCard from '@/components/ui/SectionCard';
import QueryError from '@/components/common/QueryError';
import QueryStatusBadge from '@/components/common/QueryStatusBadge';
import { approvalQueries } from '@/queries/approvals.queries';
import { useUiStore } from '@/store/useUiStore';
import styles from './Approvals.module.scss';

const { Text } = Typography;

const AUTO_REFRESH_MS = 30 * 1000;
const MAX_POLLED_PAGES = 3;

/**
 * Lists claims awaiting this approver's review as an infinite list
 * (topic 5), loaded a page at a time with the API's keyset cursor.
 */
export default function ApprovalsPage() {
  return (
    <ApproverLayout>
      <Approvals />
    </ApproverLayout>
  );
}

function Approvals() {
  const autoRefresh = useUiStore((state) => state.approvalsAutoRefresh);
  const setAutoRefresh = useUiStore((state) => state.setApprovalsAutoRefresh);

  const queueQuery = useInfiniteQuery({
    ...approvalQueries.queueInfinite(),
    // Execution control (topic 2): poll while the tab is visible, so claims
    // other people submit (or other approvers clear) show up on their own.
    // The toggle is client state in Zustand; React Query just reads it.
    //
    // Refetching an infinite query re-requests EVERY loaded page, one after
    // another (each cursor depends on the page before it). Twenty pages
    // deep, one poll would be twenty requests every 30s - so polling only
    // runs while you're near the top of the queue, where new claims appear.
    refetchInterval: (query) =>
      autoRefresh && (query.state.data?.pages.length ?? 0) <= MAX_POLLED_PAGES
        ? AUTO_REFRESH_MS
        : false,
    refetchIntervalInBackground: false,
  });
  const {
    data,
    error,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = queueQuery;

  // data.pages is one { data, nextCursor } per loaded page; the table wants one flat list.
  const claims = useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);
  const pollingPaused = autoRefresh && (data?.pages.length ?? 0) > MAX_POLLED_PAGES;

  // Infinite scroll: load the next page when the sentinel below the table
  // comes within 200px of the viewport. `!isFetching` matters: calling
  // fetchNextPage during a background refetch cancels that refetch.
  const sentinelRef = useRef(null);
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetching) fetchNextPage();
      },
      { rootMargin: '200px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, fetchNextPage]);

  return (
    <div className={styles.page}>
      <PageHeader title="Pending Approvals" subtitle="Claims waiting for your decision." />
      <SectionCard
        padded={false}
        title={isPending ? 'Loading...' : `${claims.length} loaded${hasNextPage ? '' : ' (all)'}`}
        extra={
          <Space wrap>
            <QueryStatusBadge query={queueQuery} />
            <Space size={6}>
              <Switch size="small" checked={autoRefresh} onChange={setAutoRefresh} />
              <Text type="secondary">
                {pollingPaused
                  ? 'Auto-refresh paused while browsing deep in the queue'
                  : 'Auto-refresh every 30s'}
              </Text>
            </Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
              loading={isFetching && !isFetchingNextPage && !isPending}
            >
              Refresh
            </Button>
          </Space>
        }
      >
        {isError && !data ? (
          <QueryError
            error={error}
            title="Failed to load the approval queue"
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        ) : (
          <>
            <ApprovalTable approvals={claims} loading={isPending} pagination={false} />
            <div ref={sentinelRef} className={styles.loadMore}>
              {hasNextPage ? (
                <Button
                  onClick={() => fetchNextPage()}
                  loading={isFetchingNextPage}
                  disabled={isFetching && !isFetchingNextPage}
                >
                  Load more
                </Button>
              ) : (
                !isPending &&
                claims.length > 0 && <Text type="secondary">You&apos;re all caught up.</Text>
              )}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
