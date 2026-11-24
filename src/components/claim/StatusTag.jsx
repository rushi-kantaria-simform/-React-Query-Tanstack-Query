import { Tag } from 'antd';

const STATUS_COLORS = {
  APPROVED: 'green',
  REJECTED: 'red',
  PENDING_L1: 'gold',
  PENDING_L2: 'blue',
  DRAFT: 'default',
};

const STATUS_LABELS = {
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PENDING_L1: 'Pending L1',
  PENDING_L2: 'Pending L2',
  DRAFT: 'Draft',
};

/**
 * Colored tag representing a claim's status.
 * @param {{ status: string }} props
 */
export default function StatusTag({ status }) {
  return <Tag color={STATUS_COLORS[status] || 'default'}>{STATUS_LABELS[status] || status}</Tag>;
}
