'use client';

import { useMutationState, useQuery } from '@tanstack/react-query';
import { Button, Card, Descriptions, List, Spin, Timeline } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { useNavigation } from '@/context';
import AppLayout from '@/components/layout/AppLayout';
import ClaimItemTable from '@/components/claim/ClaimItemTable';
import ReceiptUploader from '@/components/claim/ReceiptUploader';
import StatusTag from '@/components/claim/StatusTag';
import QueryError from '@/components/common/QueryError';
import { claimQueries } from '@/queries/claims.queries';
import { mutationKeys } from '@/queries/keys';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency, formatDate } from '@/utils/helpers';
import styles from './ClaimDetail.module.scss';

/**
 * Claim detail page UI: summary, claim items, uploaded receipts, a receipt
 * uploader, and the claim's status history. Usually renders straight from
 * the cache the server hydrated (see ./page.js).
 * @param {{ id: string }} props
 */
export default function ClaimDetailView({ id }) {
  // AppLayout's AuthGuard renders the content only once the user is known,
  // so the queries below never fire unauthenticated.
  return (
    <AppLayout>
      <ClaimDetail id={id} />
    </AppLayout>
  );
}

function ClaimDetail({ id }) {
  const { navigate, pendingPath } = useNavigation();

  const claimQuery = useQuery(claimQueries.detail(id));
  // Dependent query (topic 2): receipts only once the claim itself loaded.
  // If the claim 404s (wrong id, or someone else's claim), there's no
  // point asking for its receipts too. When the server prefetched both,
  // both are already cached and this changes nothing.
  const receiptsQuery = useQuery({ ...claimQueries.receipts(id), enabled: claimQuery.isSuccess });

  // Uploads still in flight for THIS claim, read from the MutationCache.
  // Each one's `variables` ({ claimItemId, file }) is enough to draw a
  // provisional row - the "optimistic UI via variables" pattern, with no
  // cache surgery and nothing to roll back if it fails.
  const pendingUploads = useMutationState({
    filters: { mutationKey: mutationKeys.uploadReceipt(id), status: 'pending' },
    select: (mutation) => mutation.state.variables,
  });

  if (claimQuery.isPending) {
    return (
      <div className={styles.spinner}>
        <Spin size="large" />
      </div>
    );
  }

  if (claimQuery.isError) {
    return (
      <QueryError
        error={claimQuery.error}
        title="Unable to load this claim"
        onRetry={() => claimQuery.refetch()}
        isRetrying={claimQuery.isFetching}
      />
    );
  }

  const claim = claimQuery.data;
  const receipts = receiptsQuery.data ?? [];
  const editRoute = `${APP_ROUTES.CLAIMS}/${id}/edit`;

  const receiptRows = [
    ...pendingUploads.map((upload, index) => ({
      id: `pending-${index}`,
      fileName: upload.file.name,
      pending: true,
    })),
    ...receipts,
  ];

  return (
    <div className={styles.page}>
      <Card
        title="Claim Summary"
        extra={
          claim.status === 'REJECTED' && (
            <Button
              type="primary"
              loading={pendingPath === editRoute}
              onClick={() => navigate(editRoute)}
            >
              Edit Claim
            </Button>
          )
        }
      >
        <Descriptions column={2}>
          <Descriptions.Item label="Claim Number">{claim.claimNumber}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <StatusTag status={claim.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Title">{claim.title}</Descriptions.Item>
          <Descriptions.Item label="Total Amount">
            {formatCurrency(claim.totalAmount)}
          </Descriptions.Item>
          <Descriptions.Item label="Submitted Date">
            {formatDate(claim.submittedAt)}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Claim Items">
        <ClaimItemTable mode="view" items={claim.claimItems ?? []} />
      </Card>

      <Card title="Uploaded Receipts">
        {receiptsQuery.isError ? (
          <QueryError
            error={receiptsQuery.error}
            title="Failed to load receipts"
            onRetry={() => receiptsQuery.refetch()}
            isRetrying={receiptsQuery.isFetching}
          />
        ) : (
          <List
            loading={receiptsQuery.isPending}
            dataSource={receiptRows}
            locale={{ emptyText: 'No receipts uploaded yet' }}
            renderItem={(receipt) => (
              <List.Item
                key={receipt.id}
                className={receipt.pending ? styles.pendingReceipt : undefined}
              >
                <List.Item.Meta
                  avatar={receipt.pending ? <LoadingOutlined /> : null}
                  title={receipt.fileName}
                  description={
                    receipt.pending
                      ? 'Uploading...'
                      : `${receipt.mimeType} · ${formatDate(receipt.uploadedAt)}`
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      <Card title="Upload Receipt">
        <ReceiptUploader
          claimId={id}
          claimItems={claim.claimItems ?? []}
          receipts={receipts}
          pendingUploads={pendingUploads}
        />
      </Card>

      <Card title="History">
        <Timeline
          items={(claim.history || []).map((entry) => ({
            content: `${entry.action} — ${formatDate(entry.createdAt)}`,
          }))}
        />
      </Card>
    </div>
  );
}
