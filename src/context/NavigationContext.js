'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import RouteProgress from '@/components/common/RouteProgress';

export const NavigationContext = createContext({
  navigate: () => {},
  isNavigating: false,
  pendingPath: null,
});

/**
 * Makes client-side route changes observable.
 *
 * `router.push()` resolves immediately while React keeps the current page
 * on screen until the destination is ready, so a plain push looks like a
 * dead click. Running it inside a transition keeps `isNavigating` true for
 * that whole window, which drives the top progress bar and lets the
 * component that started the navigation show its own pending state.
 * @param {{ children: React.ReactNode }} props
 */
export function NavigationProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [pendingPath, setPendingPath] = useState(null);

  // A finished navigation lands on a new pathname; drop the pending target
  // so nav items and buttons return to their resting state.
  useEffect(() => {
    setPendingPath(null);
  }, [pathname]);

  /**
   * Navigates to `path` and reports the transition to the rest of the app.
   * @param {string} path
   * @param {{ replace?: boolean }} [options] `replace` swaps the current
   * history entry instead of pushing a new one.
   */
  const navigate = useCallback(
    (path, { replace = false } = {}) => {
      if (!path || path === pathname) return;

      setPendingPath(path);
      startTransition(() => {
        if (replace) {
          router.replace(path);
        } else {
          router.push(path);
        }
      });
    },
    [pathname, router]
  );

  const value = useMemo(
    () => ({ navigate, isNavigating: isPending, pendingPath }),
    [navigate, isPending, pendingPath]
  );

  return (
    <NavigationContext.Provider value={value}>
      <RouteProgress active={isPending} />
      {children}
    </NavigationContext.Provider>
  );
}

/**
 * Access the navigation helpers.
 * @returns {{ navigate: (path: string, options?: { replace?: boolean }) => void,
 *   isNavigating: boolean, pendingPath: string | null }}
 */
export function useNavigation() {
  return useContext(NavigationContext);
}
