'use client';

import { useState } from 'react';
import { Button, Card, DatePicker, Space, Typography, message } from 'antd';
import { ExportOutlined } from '@ant-design/icons';
import FinanceLayout from '@/components/layout/FinanceLayout';
import ClaimsPreviewTable from '@/components/finance/ClaimsPreviewTable';
import { useExportClaims } from '@/queries/misc.mutations';
import { getErrorMessage } from '@/lib/errors';
import { parseBlobErrorMessage } from '@/utils/helpers';
import { saveBlob } from '@/utils/download';
import styles from './ExportClaims.module.scss';

const { Title, Text } = Typography;

/**
 * Lets finance download approved claims within a date range as a CSV file.
 * The download is a mutation, not a query: it's a one-off action whose
 * result must never be cached or refetched.
 */
export default function ExportClaimsPage() {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const exportClaims = useExportClaims();

  const handleExport = () => {
    if (!startDate || !endDate) {
      message.warning('Please select both a start and end date');
      return;
    }
    if (startDate.isAfter(endDate)) {
      message.warning('Start date must be before the end date');
      return;
    }

    exportClaims.mutate(
      { startDate: startDate.format('YYYY-MM-DD'), endDate: endDate.format('YYYY-MM-DD') },
      {
        onSuccess: (blob) => {
          saveBlob(blob, 'approved-claims.csv');
          message.success('Approved claims exported successfully');
        },
        // The request asked for a Blob, so even a JSON error body arrives
        // as one - it has to be read before its message can be shown.
        onError: async (error) => {
          const blobMessage =
            error?.response?.data instanceof Blob
              ? await parseBlobErrorMessage(error.response.data)
              : null;
          message.error(blobMessage || getErrorMessage(error, 'Export failed. Please try again.'));
        },
      }
    );
  };

  return (
    <FinanceLayout>
      <Card className={styles.card}>
        <Title level={4} className={styles.title}>
          Export Approved Claims
        </Title>
        <Text type="secondary">Download approved claims as CSV</Text>

        <Space className={styles.controls} wrap>
          <DatePicker placeholder="Start Date" value={startDate} onChange={setStartDate} />
          <DatePicker placeholder="End Date" value={endDate} onChange={setEndDate} />
          <Button
            type="primary"
            className={styles.exportButton}
            icon={<ExportOutlined />}
            onClick={handleExport}
            loading={exportClaims.isPending}
          >
            Export CSV
          </Button>
        </Space>

        <div className={styles.preview}>
          <Text strong>Preview</Text>
          <ClaimsPreviewTable />
        </div>
      </Card>
    </FinanceLayout>
  );
}
