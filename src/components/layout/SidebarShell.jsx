'use client';

import { useContext, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LoadingOutlined, LogoutOutlined } from '@ant-design/icons';
import { AuthContext, useNavigation } from '@/context';
import { APP_ROUTES } from '@/constants/routes';
import styles from './SidebarShell.module.scss';

/**
 * The navigation rail shared by all three roles: product mark, the role's
 * nav items, and Logout pinned to the bottom. Each role passes its own
 * items, so the three sidebars stay visually identical while remaining
 * separate, role-scoped components.
 *
 * A clicked item highlights and shows a spinner immediately — route
 * changes are async, and the click must never look ignored.
 * @param {{ roleLabel: string, items: Array<{ key: string, icon: React.ReactNode, label: string }> }} props
 */
export default function SidebarShell({ roleLabel, items }) {
  const pathname = usePathname();
  const router = useRouter();
  const { navigate, pendingPath } = useNavigation();
  const { logout } = useContext(AuthContext);

  // Warm each destination so menu clicks resolve without a round trip.
  useEffect(() => {
    items.forEach((item) => router.prefetch(item.key));
  }, [items, router]);

  const handleLogout = () => {
    logout();
    navigate(APP_ROUTES.LOGIN);
  };

  // Sub-routes keep their section lit (/claims/123 → "My Claims"), but the most
  // specific match wins, so /claims/create lights only "Create Claim".
  const activeKey = items
    .filter((item) => pathname === item.key || pathname.startsWith(`${item.key}/`))
    .reduce((best, item) => (!best || item.key.length > best.key.length ? item : best), null)?.key;

  return (
    <nav className={styles.sidebar} aria-label={`${roleLabel} navigation`}>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true">
          EC
        </span>
        <span className={styles.brandText}>
          <span className={styles.brandName}>Expense Claims</span>
          <span className={styles.brandRole}>{roleLabel}</span>
        </span>
      </div>

      <ul className={styles.nav}>
        {items.map((item) => {
          const isPending = pendingPath === item.key;
          const isActive = item.key === activeKey;

          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => navigate(item.key)}
                className={`${styles.navItem} ${isActive || isPending ? styles.navItemActive : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className={styles.navIcon}>{isPending ? <LoadingOutlined /> : item.icon}</span>
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>

      <button type="button" onClick={handleLogout} className={styles.logout}>
        <span className={styles.navIcon}>
          {pendingPath === APP_ROUTES.LOGIN ? <LoadingOutlined /> : <LogoutOutlined />}
        </span>
        Logout
      </button>
    </nav>
  );
}
