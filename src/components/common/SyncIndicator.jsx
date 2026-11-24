'use client';

import { useIsFetching, useIsMutating } from '@tanstack/react-query';
import { Tooltip } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import styles from './SyncIndicator.module.scss';

/**
 * Global "syncing" indicator in the header. `useIsFetching` / `useIsMutating`
 * count every in-flight query/mutation across the whole app - so background
 * refetches (window focus, polling, invalidation) are visible somewhere
 * without each page having to show its own spinner for them.
 */
export default function SyncIndicator() {
  const fetching = useIsFetching();
  const mutating = useIsMutating();

  if (fetching + mutating === 0) return null;

  return (
    <Tooltip
      title={`${fetching} quer${fetching === 1 ? 'y' : 'ies'} fetching, ${mutating} change${mutating === 1 ? '' : 's'} saving`}
    >
      <span className={styles.indicator} role="status">
        <LoadingOutlined />
        Syncing
      </span>
    </Tooltip>
  );
}
