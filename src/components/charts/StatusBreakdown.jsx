'use client';

import { Tooltip } from 'antd';
import { CheckCircleFilled, ClockCircleFilled, CloseCircleFilled } from '@ant-design/icons';
import styles from './StatusBreakdown.module.scss';

// Status colours are reserved tokens — they mean good / waiting / bad, and
// each one always ships with its icon and label so the meaning never rests
// on hue alone (the light warning step is deliberately low-contrast).
const TONES = {
  good: { className: styles.good, icon: <CheckCircleFilled /> },
  warning: { className: styles.warning, icon: <ClockCircleFilled /> },
  critical: { className: styles.critical, icon: <CloseCircleFilled /> },
};

/**
 * Part-to-whole breakdown as a single horizontal stacked bar with a legend
 * that carries every label, count, and share as text — so the bar is the
 * quick read and nothing is encoded by colour alone.
 * @param {{ segments: Array<{ key: string, label: string, value: number,
 *   tone: 'good' | 'warning' | 'critical' }>, emptyLabel?: string }} props
 */
export default function StatusBreakdown({ segments, emptyLabel = 'Nothing to show yet' }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const share = (value) => (total ? Math.round((value / total) * 100) : 0);
  const visible = segments.filter((segment) => segment.value > 0);

  return (
    <div className={styles.wrapper}>
      {total > 0 ? (
        <div className={styles.bar}>
          {visible.map((segment) => (
            <Tooltip
              key={segment.key}
              title={`${segment.label}: ${segment.value} of ${total} (${share(segment.value)}%)`}
            >
              <div
                className={styles.hit}
                style={{ flexGrow: segment.value }}
                tabIndex={0}
                role="img"
                aria-label={`${segment.label}: ${segment.value} of ${total}`}
              >
                <span className={`${styles.segment} ${TONES[segment.tone].className}`} />
              </div>
            </Tooltip>
          ))}
        </div>
      ) : (
        <div className={styles.emptyBar}>
          <span className={styles.emptyLabel}>{emptyLabel}</span>
        </div>
      )}

      <ul className={styles.legend}>
        {segments.map((segment) => (
          <li key={segment.key} className={styles.legendRow}>
            <span className={`${styles.legendIcon} ${TONES[segment.tone].className}`}>
              {TONES[segment.tone].icon}
            </span>
            <span className={styles.legendLabel}>{segment.label}</span>
            <span className={styles.legendValue}>{segment.value}</span>
            <span className={styles.legendShare}>{share(segment.value)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
