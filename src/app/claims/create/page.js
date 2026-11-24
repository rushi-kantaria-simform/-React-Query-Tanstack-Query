'use client';

import { Alert, Button, Card, Form, Input, Typography, message } from 'antd';
import AppLayout from '@/components/layout/AppLayout';
import ClaimItemTable from '@/components/claim/ClaimItemTable';
import { useNavigation } from '@/context';
import { useCreateClaim } from '@/queries/claims.mutations';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/helpers';
import styles from './CreateClaim.module.scss';

const { Text } = Typography;

/**
 * Form for submitting a new expense claim with one or more claim items.
 * The total amount is computed live from the entered claim items.
 *
 * Submission is a mutation (topic 4) whose cache invalidation lives in the
 * mutation DEFAULTS, so it also runs for a claim queued offline and sent
 * after a reload (topic 8). Errors are toasted by the global MutationCache.
 */
export default function CreateClaimPage() {
  const [form] = Form.useForm();
  const { navigate } = useNavigation();
  const createClaim = useCreateClaim();

  const claimItems = Form.useWatch('claimItems', form) || [];
  const total = claimItems.reduce((sum, item) => sum + (Number(item?.amount) || 0), 0);

  const handleSubmit = (values) => {
    const payload = {
      title: values.title,
      claimItems: values.claimItems.map((item) => ({
        expenseDate: item.expenseDate?.format('YYYY-MM-DD'),
        category: item.category,
        amount: item.amount,
        description: item.description,
      })),
    };

    // Per-call callbacks: UI reactions that only make sense while this page
    // is still mounted. (The list/dashboard invalidation is in the defaults.)
    createClaim.mutate(payload, {
      onSuccess: () => {
        message.success('Claim submitted successfully');
        navigate(APP_ROUTES.CLAIMS);
      },
    });
  };

  // isSuccess keeps the button busy until the claims list takes over, so the
  // form can't be submitted twice while that page loads.
  const busy = createClaim.isPending || createClaim.isSuccess;

  return (
    <AppLayout>
      <div className={styles.page}>
        <Card className={styles.card} title="Create Expense Claim">
          {createClaim.isPaused && (
            <Alert
              className={styles.offlineNotice}
              type="warning"
              showIcon
              title="You're offline - this claim is saved on this device"
              description="It will be submitted automatically as soon as you're back online, even if you close this page or reload."
              action={
                <Button size="small" onClick={() => navigate(APP_ROUTES.CLAIMS)}>
                  Back to my claims
                </Button>
              }
            />
          )}

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{ claimItems: [{}] }}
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
                  <ClaimItemTable mode="edit" fields={fields} add={add} remove={remove} />
                  <Form.ErrorList errors={errors} />
                </>
              )}
            </Form.List>

            <div className={styles.footer}>
              <Text strong>Total: {formatCurrency(total)}</Text>
              <Button
                type="primary"
                htmlType="submit"
                loading={busy && !createClaim.isPaused}
                disabled={createClaim.isPaused}
              >
                {createClaim.isPaused ? 'Waiting for connection...' : 'Submit Claim'}
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </AppLayout>
  );
}
