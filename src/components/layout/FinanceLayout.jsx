'use client';

import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout, Spin } from 'antd';
import AuthGuard from '@/components/common/AuthGuard';
import Header from './Header';
import FinanceSidebar from './FinanceSidebar';
import { AuthContext } from '@/context';
import { APP_ROUTES } from '@/constants/routes';
import { USER_ROLES } from '@/constants/roles';
import styles from './FinanceLayout.module.scss';

const { Sider, Content } = Layout;

function RoleGate({ children }) {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const isFinance = user?.role === USER_ROLES.FINANCE;

  useEffect(() => {
    if (user && !isFinance) {
      router.replace(APP_ROUTES.DASHBOARD);
    }
  }, [user, isFinance, router]);

  if (!isFinance) {
    return (
      <div className={styles.spinner}>
        <Spin size="large" />
      </div>
    );
  }

  return children;
}

/**
 * Shared authenticated shell for finance-only pages: finance sidebar,
 * shared header, and content area. Redirects non-finance users to the
 * claimant dashboard.
 * @param {{ children: React.ReactNode }} props
 */
export default function FinanceLayout({ children }) {
  return (
    <AuthGuard>
      <RoleGate>
        <Layout className={styles.layout}>
          <Sider width={250} className={styles.sider} breakpoint="lg" collapsedWidth={0}>
            <FinanceSidebar />
          </Sider>
          <Layout className={styles.main}>
            <Header />
            <Content className={styles.content}>
              <div className={styles.contentInner}>{children}</div>
            </Content>
          </Layout>
        </Layout>
      </RoleGate>
    </AuthGuard>
  );
}
