'use client';

import styles from './SectionCard.module.scss';

/**
 * White panel with a titled header — the container every dashboard block,
 * chart, and table sits in.
 * @param {{ title?: React.ReactNode, subtitle?: React.ReactNode,
 *   extra?: React.ReactNode, padded?: boolean, className?: string,
 *   children: React.ReactNode }} props
 */
export default function SectionCard({
  title,
  subtitle,
  extra,
  padded = true,
  className = '',
  children,
}) {
  return (
    <section className={`${styles.card} ${className}`}>
      {(title || extra) && (
        <div className={styles.header}>
          <div className={styles.headings}>
            {title && <h2 className={styles.title}>{title}</h2>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {extra && <div className={styles.extra}>{extra}</div>}
        </div>
      )}
      <div className={padded ? styles.body : styles.bodyFlush}>{children}</div>
    </section>
  );
}
