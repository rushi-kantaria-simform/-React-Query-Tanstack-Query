'use client';

import { Table, Typography } from 'antd';
import { formatCurrency, formatDate } from '@/utils/helpers';

const { Text } = Typography;

const SAMPLE_ROWS = [
  { key: 's1', claimNumber: 'CLM-0005', employeeName: 'Sample Employee', totalAmount: 6650, approvedAt: '2026-09-21' },
  { key: 's2', claimNumber: 'CLM-0004', employeeName: 'Sample Employee', totalAmount: 2600, approvedAt: '2026-09-20' },
];

const COLUMNS = [
  { title: 'Claim', dataIndex: 'claimNumber', key: 'claimNumber' },
  { title: 'Employee', dataIndex: 'employeeName', key: 'employeeName' },
  { title: 'Amount', dataIndex: 'totalAmount', key: 'totalAmount', render: formatCurrency },
  { title: 'Date', dataIndex: 'approvedAt', key: 'approvedAt', render: formatDate },
];

/**
 * Illustrative preview of what the exported CSV contains. The export
 * endpoint only returns a CSV file (no JSON list), so this shows sample
 * rows rather than a live query until an export is actually run.
 */
export default function ClaimsPreviewTable() {
  return (
    <div>
      <Text type="secondary">Sample preview — actual results depend on the selected date range</Text>
      <Table rowKey="key" columns={COLUMNS} dataSource={SAMPLE_ROWS} pagination={false} size="small" />
    </div>
  );
}
