'use client';

import { BarChartOutlined, CheckCircleOutlined, HourglassOutlined } from '@ant-design/icons';
import SidebarShell from './SidebarShell';
import { APP_ROUTES } from '@/constants/routes';

const NAV_ITEMS = [
  { key: APP_ROUTES.APPROVER_DASHBOARD, icon: <BarChartOutlined />, label: 'Dashboard' },
  { key: APP_ROUTES.APPROVALS, icon: <HourglassOutlined />, label: 'Pending Approvals' },
  { key: APP_ROUTES.APPROVED_HISTORY, icon: <CheckCircleOutlined />, label: 'Approved History' },
];

/**
 * Navigation for approver-only pages: Dashboard, Pending Approvals,
 * Approved History, and Logout. Deliberately separate from the claimant
 * sidebar.
 */
export default function ApproverSidebar() {
  return <SidebarShell roleLabel="Approver" items={NAV_ITEMS} />;
}
