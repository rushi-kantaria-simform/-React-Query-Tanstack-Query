'use client';

import styles from './RouteProgress.module.scss';

/**
 * Thin indeterminate bar pinned to the top of the viewport while a route
 * change is in flight. Rendered once by the navigation provider so every
 * page transition gets the same feedback.
 * @param {{ active: boolean }} props
 */
export default function RouteProgress({ active }) {
  if (!active) return null;

  return (
    <div className={styles.track} role="progressbar" aria-label="Loading page" aria-busy="true">
      <div className={styles.bar} />
    </div>
  );
}
