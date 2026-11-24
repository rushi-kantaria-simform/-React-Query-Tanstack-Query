'use client';

import { Tag, Tooltip } from 'antd';
import styles from './QueryStatusBadge.module.scss';

const STATUS_COLOR = { pending: 'gold', error: 'red', success: 'green' };
const FETCH_COLOR = { fetching: 'blue', paused: 'orange', idle: 'default' };

/**
 * Development-only window into the query lifecycle (topic 1).
 *
 * A query has TWO independent states, and most loading bugs come from
 * mixing them up:
 *  - `status`      - do we have data?   pending | error | success
 *  - `fetchStatus` - is a request running right now?  fetching | paused | idle
 *
 * So `success + fetching` is a background refetch (show data, maybe a small
 * spinner), `pending + fetching` is a first load (show a skeleton), and
 * `pending + paused` is a first load waiting for the network to come back.
 * `isPending` and `isFetching` are just these two fields as booleans.
 *
 * Renders nothing in production builds.
 * @param {{ query: import('@tanstack/react-query').UseQueryResult | import('@tanstack/react-query').UseInfiniteQueryResult }} props
 */
export default function QueryStatusBadge({ query }) {
  if (process.env.NODE_ENV === 'production') return null;

  const { status, fetchStatus, isStale, isPlaceholderData, dataUpdatedAt } = query;
  const updated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : 'never';

  return (
    <Tooltip
      title={`Data last updated: ${updated}. Open React Query DevTools (bottom-left) for the full cache.`}
    >
      <span className={styles.badge}>
        <Tag color={STATUS_COLOR[status]}>status: {status}</Tag>
        <Tag color={FETCH_COLOR[fetchStatus]}>fetchStatus: {fetchStatus}</Tag>
        <Tag color={isStale ? 'volcano' : 'cyan'}>{isStale ? 'stale' : 'fresh'}</Tag>
        {isPlaceholderData && <Tag color="purple">placeholder (previous page)</Tag>}
      </span>
    </Tooltip>
  );
}
