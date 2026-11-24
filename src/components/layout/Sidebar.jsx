'use client';

import { DashboardOutlined, FileAddOutlined, UnorderedListOutlined } from '@ant-design/icons';
import SidebarShell from './SidebarShell';
import { APP_ROUTES } from '@/constants/routes';

const NAV_ITEMS = [
  { key: APP_ROUTES.DASHBOARD, icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: APP_ROUTES.CLAIMS_CREATE, icon: <FileAddOutlined />, label: 'Create Claim' },
  { key: APP_ROUTES.CLAIMS, icon: <UnorderedListOutlined />, label: 'My Claims' },
];

/**
 * Primary navigation for claimant pages: Dashboard, Create Claim,
 * My Claims, and Logout.
 */
export default function Sidebar() {
  return <SidebarShell roleLabel="Claimant" items={NAV_ITEMS} />;
}
