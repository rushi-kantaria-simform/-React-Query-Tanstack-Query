'use client';

import { Layout } from 'antd';
import AuthGuard from '@/components/common/AuthGuard';
import Sidebar from './Sidebar';
import Header from './Header';
import styles from './AppLayout.module.scss';

const { Sider, Content } = Layout;

/**
 * Shared authenticated shell: sidebar navigation, header, and content area.
 * Every protected page should render its content through this component
 * instead of duplicating the sidebar/header.
 * @param {{ children: React.ReactNode }} props
 */
export default function AppLayout({ children }) {
  return (
    <AuthGuard>
      <Layout className={styles.layout}>
        <Sider width={250} className={styles.sider} breakpoint="lg" collapsedWidth={0}>
          <Sidebar />
        </Sider>
        <Layout className={styles.main}>
          <Header />
          <Content className={styles.content}>
            <div className={styles.contentInner}>{children}</div>
          </Content>
        </Layout>
      </Layout>
    </AuthGuard>
  );
}
