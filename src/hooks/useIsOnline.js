'use client';

import { useSyncExternalStore } from 'react';
import { onlineManager } from '@tanstack/react-query';

/**
 * React Query's own view of connectivity. `onlineManager` listens to the
 * browser's online/offline events, and it is what actually decides whether
 * queries and mutations run or PAUSE - so the UI reads the same source
 * rather than `navigator.onLine` directly. (DevTools → Network → "Offline"
 * fires those events, which makes this easy to try.)
 *
 * The server snapshot is `true`: there is no network to be offline from
 * during SSR, and claiming "online" keeps the server and the first client
 * render identical.
 * @returns {boolean}
 */
export function useIsOnline() {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
    () => true
  );
}
