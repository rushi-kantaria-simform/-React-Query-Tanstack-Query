'use client';

import { Button, Table } from 'antd';
import { useNavigation } from '@/context';
import { usePrefetchClaim } from '@/hooks/usePrefetchClaim';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency, formatDate } from '@/utils/helpers';

/**
 * Table listing claims awaiting this approver's review, with a View
 * action linking to the claim's detail page.
 * @param {{ approvals: Array<object>, loading?: boolean,
 *   pagination?: object | false }} props - pass `pagination={false}` for a
 *   short preview list (e.g. the dashboard's queue preview)
 */
export default function ApprovalTable({ approvals, loading, pagination = { pageSize: 10 } }) {
  const { navigate, pendingPath } = useNavigation();
  const prefetchClaim = usePrefetchClaim();

  const columns = [
    { title: 'Claim Number', dataIndex: 'claimNumber', key: 'claimNumber' },
    {
      title: 'Employee',
      key: 'employee',
      render: (_, record) => record.claimant?.name || '-',
    },
    { title: 'Title', dataIndex: 'title', key: 'title' },
    { title: 'Amount', dataIndex: 'totalAmount', key: 'totalAmount', render: formatCurrency },
    { title: 'Submitted Date', dataIndex: 'submittedAt', key: 'submittedAt', render: formatDate },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => {
        const reviewRoute = `${APP_ROUTES.APPROVALS}/${record.id}`;
        return (
          <Button
            type="link"
            onMouseEnter={() => prefetchClaim(record.id)}
            onFocus={() => prefetchClaim(record.id)}
            loading={pendingPath === reviewRoute}
            onClick={() => navigate(reviewRoute)}
          >
            View
          </Button>
        );
      },
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={approvals}
      loading={loading}
      pagination={pagination}
    />
  );
}
