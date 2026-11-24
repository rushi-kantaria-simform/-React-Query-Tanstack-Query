'use client';

import { useMutationState } from '@tanstack/react-query';
import { Alert } from 'antd';
import { useIsOnline } from '@/hooks/useIsOnline';
import styles from './OfflineBanner.module.scss';

/**
 * App-wide connectivity banner.
 *
 * Offline, React Query pauses instead of failing: queries keep showing
 * their cached data, and mutations wait in the MutationCache (create-claim
 * is also saved to localStorage, surviving a reload). This banner says so,
 * with a live count of waiting changes taken from `useMutationState` - the
 * hook for reading mutations from anywhere, not just the component that
 * started them.
 */
export default function OfflineBanner() {
  const isOnline = useIsOnline();
  const pausedCount = useMutationState({
    filters: { predicate: (mutation) => mutation.state.isPaused },
  }).length;

  if (isOnline && pausedCount === 0) return null;

  const changes = `${pausedCount} change${pausedCount === 1 ? '' : 's'}`;

  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <Alert
        type={isOnline ? 'info' : 'warning'}
        showIcon
        title={
          isOnline
            ? `Back online - sending ${changes}...`
            : pausedCount > 0
              ? `You're offline. ${changes} will be sent when you reconnect.`
              : "You're offline. Showing saved data; changes will be sent when you reconnect."
        }
      />
    </div>
  );
}
