'use client';

import { useState } from 'react';
import { Button, Select, Upload, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useUploadReceipt } from '@/queries/claims.mutations';
import { formatCurrency } from '@/utils/helpers';
import styles from './ReceiptUploader.module.scss';

/**
 * Lets the claimant attach a receipt file to one of the claim's items.
 *
 * The API allows ONE receipt per claim item (a second upload is a 409), so
 * items that already have a receipt - or have one uploading right now - are
 * disabled in the picker instead of letting the user walk into that error.
 * @param {{ claimId: string, claimItems: Array<object>, receipts?: Array<object>,
 *   pendingUploads?: Array<{ claimItemId: string }> }} props
 */
export default function ReceiptUploader({
  claimId,
  claimItems,
  receipts = [],
  pendingUploads = [],
}) {
  const [claimItemId, setClaimItemId] = useState(undefined);
  const [file, setFile] = useState(null);
  const upload = useUploadReceipt(claimId);

  const takenItemIds = new Set([
    ...receipts.map((receipt) => receipt.claimItemId),
    ...pendingUploads.map((pending) => pending.claimItemId),
  ]);

  const handleUpload = () => {
    if (!claimItemId || !file) {
      message.warning('Select a claim item and a receipt file first');
      return;
    }

    // Failure is toasted by the global MutationCache handler (meta.errorMessage);
    // the selection is kept so the user can retry without re-picking.
    upload.mutate(
      { claimItemId, file },
      {
        onSuccess: () => {
          message.success('Receipt uploaded');
          setFile(null);
          setClaimItemId(undefined);
        },
      }
    );
  };

  return (
    <div className={styles.uploader}>
      <Select
        className={styles.select}
        placeholder="Select claim item"
        value={claimItemId}
        onChange={setClaimItemId}
        options={(claimItems || []).map((item) => ({
          label: `${item.category} — ${formatCurrency(item.amount)}${takenItemIds.has(item.id) ? ' (has receipt)' : ''}`,
          value: item.id,
          disabled: takenItemIds.has(item.id),
        }))}
      />
      <Upload
        maxCount={1}
        fileList={file ? [{ uid: '-1', name: file.name, status: 'done' }] : []}
        beforeUpload={(selectedFile) => {
          setFile(selectedFile);
          return false;
        }}
        onRemove={() => setFile(null)}
      >
        <Button icon={<UploadOutlined />}>Select File</Button>
      </Upload>
      <Button
        type="primary"
        onClick={handleUpload}
        loading={upload.isPending}
        disabled={!file || !claimItemId}
      >
        Upload
      </Button>
    </div>
  );
}
