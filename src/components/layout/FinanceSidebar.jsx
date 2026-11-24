'use client';

import { BarChartOutlined, FolderOutlined } from '@ant-design/icons';
import SidebarShell from './SidebarShell';
import { APP_ROUTES } from '@/constants/routes';

const NAV_ITEMS = [
  { key: APP_ROUTES.FINANCE_DASHBOARD, icon: <BarChartOutlined />, label: 'Dashboard' },
  { key: APP_ROUTES.FINANCE_EXPORT, icon: <FolderOutlined />, label: 'Export Claims' },
];

/**
 * Navigation for finance-only pages: Dashboard, Export Claims, and Logout.
 * Deliberately separate from the claimant and approver sidebars.
 */
export default function FinanceSidebar() {
  return <SidebarShell roleLabel="Finance" items={NAV_ITEMS} />;
}
