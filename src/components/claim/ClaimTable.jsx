'use client';

import { Button, Table } from 'antd';
import StatusTag from './StatusTag';
import { useNavigation } from '@/context';
import { usePrefetchClaim } from '@/hooks/usePrefetchClaim';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency, formatDate } from '@/utils/helpers';

/**
 * Table listing a claimant's expense claims, with a View action linking
 * to each claim's detail page. Hovering/focusing View prefetches the claim.
 * @param {{ claims: Array<object>, loading?: boolean,
 *   pagination?: object | false }} props - pass `pagination={false}` for a
 *   short preview list (e.g. the dashboard's recent claims), or a controlled
 *   antd pagination object for server-side paging (My Claims)
 */
export default function ClaimTable({ claims, loading, pagination = { pageSize: 10 } }) {
  const { navigate, pendingPath } = useNavigation();
  const prefetchClaim = usePrefetchClaim();

  const columns = [
    { title: 'Claim Number', dataIndex: 'claimNumber', key: 'claimNumber' },
    { title: 'Title', dataIndex: 'title', key: 'title' },
    {
      title: 'Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: formatCurrency,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusTag status={status} />,
    },
    {
      title: 'Submitted Date',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: formatDate,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => {
        const detailRoute = `${APP_ROUTES.CLAIMS}/${record.id}`;
        return (
          <Button
            type="link"
            onMouseEnter={() => prefetchClaim(record.id)}
            onFocus={() => prefetchClaim(record.id)}
            loading={pendingPath === detailRoute}
            onClick={() => navigate(detailRoute)}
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
      dataSource={claims}
      loading={loading}
      pagination={pagination}
    />
  );
}
