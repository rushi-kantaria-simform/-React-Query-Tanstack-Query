'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { useSuspenseQueries } from '@tanstack/react-query';
import { Button, Card, Descriptions, List, Spin, Timeline } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import ApproverLayout from '@/components/layout/ApproverLayout';
import ClaimItemTable from '@/components/claim/ClaimItemTable';
import StatusTag from '@/components/claim/StatusTag';
import ApprovalPanel from '@/components/approval/ApprovalPanel';
import QueryErrorBoundary from '@/components/common/QueryErrorBoundary';
import { claimQueries } from '@/queries/claims.queries';
import { useDownloadReceipt } from '@/queries/claims.mutations';
import { formatCurrency, formatDate } from '@/utils/helpers';
import styles from './ClaimReview.module.scss';

const REVIEWABLE_STATUSES = new Set(['PENDING_L1', 'PENDING_L2']);

/**
 * Approver's claim review page - the Suspense version of data fetching
 * (topics 2 and 6).
 *
 * Compare with the claimant's detail page, which checks `isPending` /
 * `isError` itself. Here the component that uses the data never sees a
 * loading or error state at all: `useSuspenseQueries` SUSPENDS until the
 * data exists (the nearest <Suspense> shows its fallback) and THROWS if it
 * fails (the nearest error boundary renders "Try again"). Inside
 * <ClaimReview>, `claim` and `receipts` are always defined.
 *
 * Placement matters: this sits inside ApproverLayout's AuthGuard, so it
 * only renders - and only starts fetching - once a logged-in approver is
 * known. A suspense query rendered during SSR would try to fetch on the
 * server, without the user's token.
 */
export default function ClaimReviewPage() {
  const { id } = useParams();

  return (
    <ApproverLayout>
      {/* key={id}: a different claim gets a fresh boundary, not the previous claim's error. */}
      <QueryErrorBoundary key={id} title="Unable to load this claim">
        <Suspense
          fallback={
            <div className={styles.spinner}>
              <Spin size="large" />
            </div>
          }
        >
          <ClaimReview id={id} />
        </Suspense>
      </QueryErrorBoundary>
    </ApproverLayout>
  );
}

function ClaimReview({ id }) {
  // useSuspenseQueries, not two useSuspenseQuery calls: the first call
  // would suspend before the second ever ran, turning two parallel
  // requests into a waterfall.
  const [{ data: claim }, { data: receipts }] = useSuspenseQueries({
    queries: [claimQueries.detail(id), claimQueries.receipts(id)],
  });
  const download = useDownloadReceipt(id);

  return (
    <div className={styles.page}>
      <Card title="Claim Summary">
        <Descriptions column={2}>
          <Descriptions.Item label="Employee">{claim.claimant?.name}</Descriptions.Item>
          <Descriptions.Item label="Claim Number">{claim.claimNumber}</Descriptions.Item>
          <Descriptions.Item label="Title">{claim.title}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <StatusTag status={claim.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Total Amount">
            {formatCurrency(claim.totalAmount)}
          </Descriptions.Item>
          <Descriptions.Item label="Submitted Date">
            {formatDate(claim.submittedAt)}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Claim Items">
        <ClaimItemTable mode="view" items={claim.claimItems} />
      </Card>

      <Card title="Uploaded Receipts">
        <List
          dataSource={receipts}
          locale={{ emptyText: 'No receipts uploaded' }}
          renderItem={(receipt) => (
            <List.Item
              key={receipt.id}
              actions={[
                <Button
                  key="download"
                  icon={<DownloadOutlined />}
                  // One mutation serves every row; `variables` says which row it's for.
                  loading={download.isPending && download.variables?.id === receipt.id}
                  onClick={() => download.mutate(receipt)}
                >
                  Download
                </Button>,
              ]}
            >
              <List.Item.Meta
                title={receipt.fileName}
                description={formatDate(receipt.uploadedAt)}
              />
            </List.Item>
          )}
        />
      </Card>

      <Card title="History">
        <Timeline
          items={(claim.history || []).map((entry) => ({
            content: `${entry.action} — ${formatDate(entry.createdAt)}`,
          }))}
        />
      </Card>

      <Card title="Approval Decision">
        <ApprovalPanel claimId={claim.id} disabled={!REVIEWABLE_STATUSES.has(claim.status)} />
      </Card>
    </div>
  );
}
