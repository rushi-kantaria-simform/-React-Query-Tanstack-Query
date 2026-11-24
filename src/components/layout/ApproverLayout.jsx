'use client';

import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout, Spin } from 'antd';
import AuthGuard from '@/components/common/AuthGuard';
import Header from './Header';
import ApproverSidebar from './ApproverSidebar';
import { AuthContext } from '@/context';
import { APP_ROUTES } from '@/constants/routes';
import { USER_ROLES } from '@/constants/roles';
import styles from './ApproverLayout.module.scss';

const { Sider, Content } = Layout;

function RoleGate({ children }) {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const isApprover = user?.role === USER_ROLES.APPROVER;

  useEffect(() => {
    if (user && !isApprover) {
      router.replace(APP_ROUTES.DASHBOARD);
    }
  }, [user, isApprover, router]);

  if (!isApprover) {
    return (
      <div className={styles.spinner}>
        <Spin size="large" />
      </div>
    );
  }

  return children;
}

/**
 * Shared authenticated shell for approver-only pages: approver sidebar,
 * shared header, and content area. Redirects non-approvers to the
 * claimant dashboard.
 * @param {{ children: React.ReactNode }} props
 */
export default function ApproverLayout({ children }) {
  return (
    <AuthGuard>
      <RoleGate>
        <Layout className={styles.layout}>
          <Sider width={250} className={styles.sider} breakpoint="lg" collapsedWidth={0}>
            <ApproverSidebar />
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
