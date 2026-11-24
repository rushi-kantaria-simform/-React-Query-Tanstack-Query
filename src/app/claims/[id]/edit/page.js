'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useQueries } from '@tanstack/react-query';
import { Alert, Button, Card, Form, Input, Spin, Typography, message } from 'antd';
import dayjs from 'dayjs';
import AppLayout from '@/components/layout/AppLayout';
import ClaimItemTable from '@/components/claim/ClaimItemTable';
import QueryError from '@/components/common/QueryError';
import { useNavigation } from '@/context';
import { claimQueries } from '@/queries/claims.queries';
import { useEditClaim } from '@/queries/claims.mutations';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/helpers';
import styles from './EditClaim.module.scss';

const { Text } = Typography;

/** Maps an API claim onto the form's field shape. */
function toFormValues(claim) {
  return {
    title: claim.title,
    claimItems: claim.claimItems.map((item) => ({
      id: item.id,
      expenseDate: item.expenseDate ? dayjs(item.expenseDate) : undefined,
      category: item.category,
      amount: item.amount,
      description: item.description,
    })),
  };
}

/**
 * Form for editing a rejected expense claim and resubmitting it for
 * approval. Existing claim items keep their id (updated in place), new
 * rows are created, and rows removed from the grid are deleted unless a
 * receipt is already attached to them.
 */
export default function EditClaimPage() {
  return (
    <AppLayout>
      <EditClaim />
    </AppLayout>
  );
}

function EditClaim() {
  const { id } = useParams();
  const { navigate, pendingPath } = useNavigation();
  const [form] = Form.useForm();
  const editClaim = useEditClaim(id);
  const claimDetailRoute = `${APP_ROUTES.CLAIMS}/${id}`;

  /*
   * useQueries (topic 2): the claim and its receipts, fetched IN PARALLEL -
   * neither depends on the other. `combine` folds the two results into the
   * one shape this page wants.
   *
   * staleTime: 0 overrides the 30s default for this page only. Most pages
   * can show a slightly old copy; an edit form must not - editing from a
   * stale cache could re-open a claim that was already resubmitted
   * elsewhere. So the form waits for a fetch made AFTER this page mounted
   * (`isFetchedAfterMount`) rather than trusting whatever is cached.
   */
  const { claim, receipts, ready, failed, error, isFetching, refetch } = useQueries({
    queries: [
      { ...claimQueries.detail(id), staleTime: 0 },
      { ...claimQueries.receipts(id), staleTime: 0 },
    ],
    combine: ([claimResult, receiptsResult]) => ({
      claim: claimResult.data,
      receipts: receiptsResult.data,
      ready: claimResult.isFetchedAfterMount && receiptsResult.isFetchedAfterMount,
      // Either fresh fetch failing means we can't trust what's cached enough
      // to edit it (and without receipts we can't tell which rows are locked).
      failed: claimResult.isError || receiptsResult.isError,
      error: claimResult.error ?? receiptsResult.error,
      isFetching: claimResult.isFetching || receiptsResult.isFetching,
      refetch: () => Promise.all([claimResult.refetch(), receiptsResult.refetch()]),
    }),
  });

  const receiptClaimItemIds = useMemo(
    () => (receipts ?? []).map((receipt) => receipt.claimItemId),
    [receipts]
  );

  // The status of the FIRST fresh copy decides whether this claim may be
  // edited at all - captured once, so later cache updates can't re-trigger
  // it: after a successful save, useEditClaim writes PENDING_L1 into this
  // same cache entry, and that must not bounce the user away with "Only
  // rejected claims can be edited".
  const [initialStatus, setInitialStatus] = useState(null);
  useEffect(() => {
    if (initialStatus !== null || !ready || failed || !claim) return;
    setInitialStatus(claim.status);
    if (claim.status !== 'REJECTED') {
      message.error('Only rejected claims can be edited');
      navigate(claimDetailRoute, { replace: true });
    }
  }, [initialStatus, ready, failed, claim, navigate, claimDetailRoute]);

  // A background refetch (e.g. on window focus) found the claim is no
  // longer REJECTED - it was resubmitted in another tab. Warn and block the
  // save, rather than yanking the form away mid-edit.
  const changedElsewhere =
    initialStatus === 'REJECTED' &&
    claim?.status !== 'REJECTED' &&
    !editClaim.isPending &&
    !editClaim.isSuccess;

  const claimItems = Form.useWatch('claimItems', form) || [];
  const total = claimItems.reduce((sum, item) => sum + (Number(item?.amount) || 0), 0);

  const handleSubmit = (values) => {
    const payload = {
      title: values.title,
      claimItems: values.claimItems.map((item) => ({
        ...(item.id ? { id: item.id } : {}),
        expenseDate: item.expenseDate?.format('YYYY-MM-DD'),
        category: item.category,
        amount: item.amount,
        description: item.description,
      })),
    };

    editClaim.mutate(payload, {
      onSuccess: () => {
        message.success('Claim updated and resubmitted for approval');
        navigate(claimDetailRoute);
      },
    });
  };

  if (failed && initialStatus === null) {
    return (
      <QueryError
        error={error}
        title="Unable to load this claim"
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  }

  // Still loading, or a non-rejected claim on its way back to the detail page.
  if (initialStatus !== 'REJECTED') {
    return (
      <div className={styles.spinner}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Card
        className={styles.card}
        title="Edit Expense Claim"
        extra={isFetching ? <Spin size="small" /> : null}
      >
        {changedElsewhere && (
          <Alert
            className={styles.notice}
            type="warning"
            showIcon
            title="This claim was resubmitted somewhere else"
            description="It is no longer rejected, so it can't be edited. Your changes here won't be saved."
          />
        )}
        {/* initialValues is read once, on mount - so later refetches can't
            overwrite what the user is typing. */}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={toFormValues(claim)}
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: 'Title is required' }]}
          >
            <Input placeholder="Title" />
          </Form.Item>

          <Form.List
            name="claimItems"
            rules={[
              {
                validator: async (_, items) => {
                  if (!items || items.length < 1) {
                    return Promise.reject(new Error('Add at least one claim item'));
                  }
                },
              },
            ]}
          >
            {(fields, { add, remove }, { errors }) => (
              <>
                <ClaimItemTable
                  mode="edit"
                  fields={fields}
                  add={add}
                  remove={remove}
                  disabledRemoveIds={receiptClaimItemIds}
                />
                <Form.ErrorList errors={errors} />
              </>
            )}
          </Form.List>

          <div className={styles.footer}>
            <Text strong>Total: {formatCurrency(total)}</Text>
            <div className={styles.actions}>
              <Button
                loading={!editClaim.isPending && pendingPath === claimDetailRoute}
                onClick={() => navigate(claimDetailRoute)}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                // isSuccess keeps it busy until the detail page takes over,
                // so the claim can't be resubmitted twice.
                loading={editClaim.isPending || editClaim.isSuccess}
                disabled={changedElsewhere}
              >
                Save &amp; Resubmit
              </Button>
            </div>
          </div>
        </Form>
      </Card>
    </div>
  );
}
