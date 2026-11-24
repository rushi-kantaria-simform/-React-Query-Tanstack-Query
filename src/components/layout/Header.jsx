'use client';

import { useContext } from 'react';
import { AuthContext } from '@/context';
import SyncIndicator from '@/components/common/SyncIndicator';
import styles from './Header.module.scss';

const ROLE_LABELS = {
  CLAIMANT: 'Claimant',
  APPROVER: 'Approver',
  FINANCE: 'Finance',
};

/**
 * Top bar: the signed-in user's avatar, name, and role, plus the global
 * React Query sync indicator.
 * @param {{ title?: string }} props
 */
export default function Header({ title = 'Expense Claims' }) {
  const { user } = useContext(AuthContext);
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || '?';

  return (
    <header className={styles.header}>
      <span className={styles.titleGroup}>
        <span className={styles.title}>{title}</span>
        <SyncIndicator />
      </span>

      <div className={styles.user}>
        <span className={styles.avatar} aria-hidden="true">
          {initial}
        </span>
        <span className={styles.identity}>
          <span className={styles.name}>{user?.name}</span>
          {user?.role && <span className={styles.role}>{ROLE_LABELS[user.role] || user.role}</span>}
        </span>
      </div>
    </header>
  );
}
