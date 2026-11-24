'use client';

import { ArrowDownOutlined, ArrowUpOutlined, RightOutlined } from '@ant-design/icons';
import styles from './StatCard.module.scss';

/**
 * Renders the optional change line under a stat. `direction` is derived from
 * the delta's sign; whether that direction is *good* is the caller's call
 * (more rejections is not an improvement), so the colour follows
 * `upIsGood` rather than the sign alone.
 * @param {{ delta: { value: number, period: string, upIsGood?: boolean } }} props
 */
function Delta({ delta }) {
  const { value, period, upIsGood = true } = delta;
  if (!value) {
    return <span className={styles.deltaFlat}>No change {period}</span>;
  }

  const isUp = value > 0;
  const isGood = isUp === upIsGood;

  return (
    <span className={`${styles.delta} ${isGood ? styles.deltaGood : styles.deltaBad}`}>
      {isUp ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
      {isUp ? '+' : '−'}
      {Math.abs(value)}
      <span className={styles.deltaPeriod}>{period}</span>
    </span>
  );
}

/**
 * A single headline number: label, value, an accent icon, and either a
 * change-vs-period line or a plain footnote. Becomes a button when `onClick`
 * is passed, so a stat can drill through to the list behind it.
 * @param {{ label: string, value: React.ReactNode, icon?: React.ReactNode,
 *   tone?: 'blue' | 'amber' | 'green' | 'red' | 'violet',
 *   delta?: { value: number, period: string, upIsGood?: boolean },
 *   footnote?: React.ReactNode, onClick?: () => void, loading?: boolean }} props
 */
export default function StatCard({
  label,
  value,
  icon,
  tone = 'blue',
  delta,
  footnote,
  onClick,
  loading = false,
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`${styles.card} ${styles[tone]} ${onClick ? styles.clickable : ''}`}
    >
      <span className={styles.top}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <span className={styles.label}>{label}</span>
        {onClick && <RightOutlined className={styles.chevron} />}
      </span>

      <span className={`${styles.value} ${loading ? styles.valueLoading : ''}`}>
        {loading ? '—' : value}
      </span>

      {!loading && delta && <Delta delta={delta} />}
      {!loading && !delta && footnote && <span className={styles.footnote}>{footnote}</span>}
    </Tag>
  );
}
