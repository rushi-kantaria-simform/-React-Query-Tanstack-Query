'use client';

import styles from './PageHeader.module.scss';

/**
 * Title block that opens a page: heading, supporting line, and an optional
 * slot on the right for context (today's date) and a primary action.
 * @param {{ title: React.ReactNode, subtitle?: React.ReactNode,
 *   meta?: React.ReactNode, actions?: React.ReactNode }} props
 */
export default function PageHeader({ title, subtitle, meta, actions }) {
  return (
    <header className={styles.header}>
      <div className={styles.headings}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {(meta || actions) && (
        <div className={styles.aside}>
          {meta}
          {actions}
        </div>
      )}
    </header>
  );
}
