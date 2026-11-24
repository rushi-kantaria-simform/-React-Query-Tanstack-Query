'use client';

import { Button, DatePicker, Form, Input, InputNumber, Select, Table, Tooltip } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { EXPENSE_CATEGORIES } from '@/constants/category';
import { formatCurrency, formatDate } from '@/utils/helpers';
import styles from './ClaimItemTable.module.scss';

const VIEW_COLUMNS = [
  { title: 'Date', dataIndex: 'expenseDate', key: 'expenseDate', render: formatDate },
  { title: 'Category', dataIndex: 'category', key: 'category' },
  { title: 'Amount', dataIndex: 'amount', key: 'amount', render: formatCurrency },
  { title: 'Description', dataIndex: 'description', key: 'description' },
];

/**
 * Renders a claim's expense items.
 *
 * In `view` mode it's a read-only table (used on the claim detail page).
 * In `edit` mode it renders an editable grid driven by an antd `Form.List`
 * (used on the create-claim page) — pass through `fields`, `add`, and
 * `remove` from the enclosing `Form.List` render prop.
 *
 * @param {{
 *   mode?: 'view' | 'edit',
 *   items?: Array<{ id: string, expenseDate: string, category: string, amount: number, description?: string }>,
 *   fields?: Array<{ key: number, name: number }>,
 *   add?: () => void,
 *   remove?: (name: number) => void,
 *   disabledRemoveIds?: Array<string>,
 * }} props
 */
export default function ClaimItemTable({ mode = 'view', items, fields, add, remove, disabledRemoveIds = [] }) {
  const form = Form.useFormInstance();

  if (mode === 'view') {
    return <Table rowKey="id" columns={VIEW_COLUMNS} dataSource={items} pagination={false} />;
  }

  return (
    <div className={styles.grid}>
      <div className={styles.gridHeader}>
        <span>Date</span>
        <span>Category</span>
        <span>Amount</span>
        <span>Description</span>
        <span />
      </div>
      {fields.map((field) => {
        const claimItemId = form?.getFieldValue(['claimItems', field.name, 'id']);
        const hasReceipt = Boolean(claimItemId) && disabledRemoveIds.includes(claimItemId);
        const removeDisabled = fields.length <= 1 || hasReceipt;

        return (
          <div key={field.key} className={styles.gridRow}>
            <Form.Item name={[field.name, 'id']} hidden>
              <Input type="hidden" />
            </Form.Item>
            <Form.Item
              name={[field.name, 'expenseDate']}
              rules={[{ required: true, message: 'Date required' }]}
              className={styles.cellItem}
            >
              <DatePicker className={styles.cell} />
            </Form.Item>
            <Form.Item
              name={[field.name, 'category']}
              rules={[{ required: true, message: 'Category required' }]}
              className={styles.cellItem}
            >
              <Select className={styles.cell} placeholder="Category" options={EXPENSE_CATEGORIES} />
            </Form.Item>
            <Form.Item
              name={[field.name, 'amount']}
              rules={[
                { required: true, message: 'Amount required' },
                { type: 'number', min: 0.01, message: 'Must be greater than 0' },
              ]}
              className={styles.cellItem}
            >
              <InputNumber className={styles.cell} placeholder="Amount" min={0.01} />
            </Form.Item>
            <Form.Item name={[field.name, 'description']} noStyle>
              <Input className={styles.cell} placeholder="Description" />
            </Form.Item>
            <Tooltip title={hasReceipt ? 'Cannot remove: a receipt is attached to this item' : undefined}>
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                className={styles.removeButton}
                onClick={() => remove(field.name)}
                disabled={removeDisabled}
              />
            </Tooltip>
          </div>
        );
      })}
      <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()}>
        Add Item
      </Button>
    </div>
  );
}
