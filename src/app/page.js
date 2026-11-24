'use client';

import { useContext } from 'react';
import { Typography, Button } from 'antd';
import { AuthContext, useNavigation } from '@/context';
import { APP_ROUTES, getRoleHomeRoute } from '@/constants/routes';
import styles from './page.module.scss';

const { Title, Paragraph } = Typography;

/**
 * Landing page shown at the app root.
 */
export default function Home() {
  const { user, loading } = useContext(AuthContext);
  const { navigate, pendingPath } = useNavigation();

  // Signed-in visitors go straight to their own dashboard; everyone else
  // gets the login screen.
  const destination = user ? getRoleHomeRoute(user.role) : APP_ROUTES.LOGIN;

  return (
    <div className={styles.container}>
      <Title level={1} className={styles.title}>
        Expense Claims Management
      </Title>
      <Paragraph className={styles.subtitle}>
        Next.js Frontend initialized successfully.
      </Paragraph>
      <Button
        type="primary"
        size="large"
        loading={loading || pendingPath === destination}
        onClick={() => navigate(destination)}
      >
        Get Started
      </Button>
    </div>
  );
}
