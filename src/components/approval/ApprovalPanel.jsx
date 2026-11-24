'use client';

import { useState } from 'react';
import { Button, Input, Modal, Space, Typography, message } from 'antd';
import { useNavigation } from '@/context';
import { useReviewClaim } from '@/queries/approvals.mutations';
import { getErrorMessage, getStatus } from '@/lib/errors';
import { APP_ROUTES } from '@/constants/routes';
import styles from './ApprovalPanel.module.scss';

const { Text } = Typography;
const { TextArea } = Input;

/**
 * Approve/reject controls for a claim pending this approver's review.
 * Approve asks for confirmation; reject requires a non-empty reason.
 *
 * The decision is applied optimistically (see useReviewClaim): the claim
 * leaves the queue before the server answers, and comes back if it fails.
 * @param {{ claimId: string, disabled?: boolean }} props
 */
export default function ApprovalPanel({ claimId, disabled = false }) {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);
  const { navigate } = useNavigation();
  const review = useReviewClaim(claimId);

  const submitReview = (decision) => {
    review.mutate(decision, {
      onSuccess: () => {
        message.success(decision.status === 'APPROVED' ? 'Claim approved' : 'Claim rejected');
        navigate(APP_ROUTES.APPROVALS);
      },
      onError: (error) => {
        // 409 = the claim is no longer pending at this level: another
        // approver decided it first (two people opened the same claim).
        // The optimistic removal has been rolled back and the claim is
        // being refetched, so this page will show its real status.
        if (getStatus(error) === 409) {
          message.warning(
            `${getErrorMessage(error, 'This claim was already reviewed')} - showing its latest status.`
          );
        } else {
          message.error(getErrorMessage(error, 'Failed to submit review'));
        }
      },
    });
  };

  const handleApprove = () => {
    Modal.confirm({
      title: 'Approve this claim?',
      content: 'This action cannot be undone.',
      okText: 'Approve',
      onOk: () => submitReview({ status: 'APPROVED' }),
    });
  };

  const handleReject = () => {
    if (!reason.trim()) {
      setReasonError(true);
      return;
    }
    submitReview({ status: 'REJECTED', reason: reason.trim() });
  };

  // isSuccess keeps both buttons busy until the queue page takes over, so
  // the review can't be submitted twice while that page loads.
  const busy = review.isPending || review.isSuccess;

  return (
    <div className={styles.panel}>
      <TextArea
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
          if (event.target.value.trim()) setReasonError(false);
        }}
        placeholder="Reason is required only for rejection"
        rows={3}
        status={reasonError ? 'error' : ''}
        disabled={disabled}
      />
      {reasonError && <Text type="danger">A reason is required to reject a claim</Text>}
      <Space className={styles.actions}>
        <Button
          danger
          onClick={handleReject}
          loading={busy && review.variables?.status === 'REJECTED'}
          disabled={disabled || busy}
        >
          Reject
        </Button>
        <Button
          type="primary"
          className={styles.approveButton}
          onClick={handleApprove}
          loading={busy && review.variables?.status === 'APPROVED'}
          disabled={disabled || busy}
        >
          Approve
        </Button>
      </Space>
    </div>
  );
}
