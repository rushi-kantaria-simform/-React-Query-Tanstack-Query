'use client';

import { useMemo, useState } from 'react';
import { Button, Empty, Input, Skeleton, Table } from 'antd';
import { useNavigation } from '@/context';
import { usePrefetchClaim } from '@/hooks/usePrefetchClaim';
import { APP_ROUTES } from '@/constants/routes';
import { formatCurrency, formatDate } from '@/utils/helpers';
import StatusTag from '@/components/claim/StatusTag';
import styles from './ApprovalHistoryTable.module.scss';

/**
 * Table listing claims this approver has personally approved, with search
 * by claim number/employee name and a View action linking to the claim's
 * detail page.
 * @param {{ history: Array<object>, loading?: boolean }} props
 */
export default function ApprovalHistoryTable({ history, loading }) {
  const { navigate, pendingPath } = useNavigation();
  const prefetchClaim = usePrefetchClaim();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHistory = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return history;

    return history.filter(
      (record) =>
        record.claimNumber?.toLowerCase().includes(term) ||
        record.claimant?.name?.toLowerCase().includes(term)
    );
  }, [history, searchTerm]);

  const columns = [
    { title: 'Claim Number', dataIndex: 'claimNumber', key: 'claimNumber' },
    {
      title: 'Employee',
      key: 'employee',
      render: (_, record) => record.claimant?.name || '-',
    },
    { title: 'Title', dataIndex: 'title', key: 'title' },
    { title: 'Amount', dataIndex: 'totalAmount', key: 'totalAmount', render: formatCurrency },
    {
      title: 'Approved Date',
      dataIndex: 'approvedAt',
      key: 'approvedAt',
      render: formatDate,
      sorter: (a, b) => new Date(a.approvedAt) - new Date(b.approvedAt),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusTag status={status} />,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => {
        const detailRoute = `${APP_ROUTES.APPROVALS}/${record.id}`;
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

  if (loading) {
    return <Skeleton active paragraph={{ rows: 6 }} />;
  }

  if (history.length === 0) {
    return <Empty description="No approved claims yet" />;
  }

  return (
    <div className={styles.wrapper}>
      <Input.Search
        allowClear
        placeholder="Search by claim number or employee name"
        className={styles.search}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
      <Table
        rowKey="id"
        columns={columns}
        dataSource={filteredHistory}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}
