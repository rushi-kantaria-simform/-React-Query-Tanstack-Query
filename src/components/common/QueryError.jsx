'use client';

import { Button, Result } from 'antd';
import { getErrorMessage, getStatus } from '@/lib/errors';

/**
 * Inline error for a query that failed on its FIRST load - it has no data,
 * so there's nothing to show but the failure and a way to retry. (A failed
 * background refetch keeps its data on screen and is toasted globally
 * instead - see the QueryCache in lib/queryClient.js.)
 * @param {{ error: unknown, onRetry?: () => void, isRetrying?: boolean, title?: string }} props
 */
export default function QueryError({
  error,
  onRetry,
  isRetrying = false,
  title = 'Something went wrong',
}) {
  const status = getStatus(error);

  return (
    <Result
      status={status === 404 ? '404' : status === 403 ? '403' : 'error'}
      title={status === 404 ? 'Not found' : title}
      subTitle={getErrorMessage(
        error,
        'Could not reach the server. Check your connection and try again.'
      )}
      extra={
        onRetry && (
          <Button type="primary" onClick={onRetry} loading={isRetrying}>
            Try again
          </Button>
        )
      }
    />
  );
}
