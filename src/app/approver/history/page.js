'use client';

import { useQuery } from '@tanstack/react-query';
import ApproverLayout from '@/components/layout/ApproverLayout';
import ApprovalHistoryTable from '@/components/approval/ApprovalHistoryTable';
import PageHeader from '@/components/ui/PageHeader';
import SectionCard from '@/components/ui/SectionCard';
import QueryError from '@/components/common/QueryError';
import { approvalQueries } from '@/queries/approvals.queries';
import styles from './History.module.scss';

/**
 * Lists claims this approver has personally approved.
 */
export default function ApprovedHistoryPage() {
  return (
    <ApproverLayout>
      <ApprovedHistory />
    </ApproverLayout>
  );
}

function ApprovedHistory() {
  // Same key as the approver dashboard's trend chart, which `select`s a
  // monthly series from it - one request serves both pages.
  const { data, error, isPending, isError, isFetching, refetch } = useQuery(
    approvalQueries.history()
  );

  return (
    <div className={styles.page}>
      <PageHeader title="Approved History" subtitle="Every claim you have personally approved." />
      <SectionCard>
        {isError && !data ? (
          <QueryError
            error={error}
            title="Failed to load your history"
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        ) : (
          <ApprovalHistoryTable history={data ?? []} loading={isPending} />
        )}
      </SectionCard>
    </div>
  );
}
