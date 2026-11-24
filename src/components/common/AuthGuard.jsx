'use client';

import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Spin } from 'antd';
import { AuthContext } from '@/context';
import { APP_ROUTES } from '@/constants/routes';
import styles from './AuthGuard.module.scss';

/**
 * Renders `children` only once an authenticated user is loaded. Shows a
 * centered spinner while auth state is resolving, and redirects to login
 * when no user is present.
 * @param {{ children: React.ReactNode }} props
 */
export default function AuthGuard({ children }) {
  const { user, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(APP_ROUTES.LOGIN);
    }
  }, [loading, user, router]);

  // Keep the spinner up while the redirect to login is in flight — going
  // blank makes the app look broken for the length of that navigation.
  if (loading || !user) {
    return (
      <div className={styles.spinner}>
        <Spin size="large" />
      </div>
    );
  }

  return children;
}
