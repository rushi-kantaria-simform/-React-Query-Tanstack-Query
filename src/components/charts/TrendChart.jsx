'use client';

import { useId, useState } from 'react';
import { niceScale } from '@/utils/series';
import styles from './TrendChart.module.scss';

// Drawn in viewBox units and scaled to the card by CSS, so the geometry
// below is resolution independent. The bottom band is reserved for the
// month labels — the plot never grows into it.
const VIEW_WIDTH = 720;
const VIEW_HEIGHT = 240;
const PAD_LEFT = 42;
const PAD_RIGHT = 20;
const PAD_TOP = 20;
const PAD_BOTTOM = 34;

const PLOT_LEFT = PAD_LEFT;
const PLOT_RIGHT = VIEW_WIDTH - PAD_RIGHT;
const PLOT_TOP = PAD_TOP;
const PLOT_BOTTOM = VIEW_HEIGHT - PAD_BOTTOM;

/**
 * Single-series area chart for a count over time.
 *
 * One series, so there is no legend — the card title names what is
 * plotted. Hovering (or arrow-keying) the plot moves a crosshair and reads
 * out that month; the same numbers are also in the visually hidden table
 * underneath, so no value is reachable only by hover.
 * @param {{ data: Array<{ label: string, fullLabel: string, value: number }>,
 *   seriesLabel: string, emptyLabel?: string }} props
 */
export default function TrendChart({ data, seriesLabel, emptyLabel = 'No activity yet' }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const tableId = useId();

  const points = data.length ? data : [];
  const isEmpty = !points.some((point) => point.value > 0);
  const { max, ticks } = niceScale(Math.max(...points.map((point) => point.value), 0), { integer: true });

  const stepX = points.length > 1 ? (PLOT_RIGHT - PLOT_LEFT) / (points.length - 1) : 0;
  const xAt = (index) => (points.length > 1 ? PLOT_LEFT + index * stepX : (PLOT_LEFT + PLOT_RIGHT) / 2);
  const yAt = (value) => PLOT_BOTTOM - (value / max) * (PLOT_BOTTOM - PLOT_TOP);

  const linePath = points.map((point, index) => `${index ? 'L' : 'M'}${xAt(index)},${yAt(point.value)}`).join(' ');
  const areaPath = points.length
    ? `${linePath} L${xAt(points.length - 1)},${PLOT_BOTTOM} L${xAt(0)},${PLOT_BOTTOM} Z`
    : '';

  const lastIndex = points.length - 1;
  const readIndex = activeIndex ?? lastIndex;
  const active = points[readIndex];

  const handlePointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || points.length < 2) return;
    const xInView = ((event.clientX - bounds.left) / bounds.width) * VIEW_WIDTH;
    const index = Math.round((xInView - PLOT_LEFT) / stepX);
    setActiveIndex(Math.min(Math.max(index, 0), lastIndex));
  };

  const handleKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = (activeIndex ?? lastIndex) + (event.key === 'ArrowRight' ? 1 : -1);
    setActiveIndex(Math.min(Math.max(next, 0), lastIndex));
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.plot}>
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          className={styles.svg}
          role="img"
          aria-label={`${seriesLabel} by month`}
          aria-describedby={tableId}
          tabIndex={0}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActiveIndex(null)}
          onBlur={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PLOT_LEFT}
                x2={PLOT_RIGHT}
                y1={yAt(tick)}
                y2={yAt(tick)}
                className={tick === 0 ? styles.baseline : styles.gridline}
              />
              <text x={PLOT_LEFT - 10} y={yAt(tick) + 4} className={styles.axisLabel} textAnchor="end">
                {tick}
              </text>
            </g>
          ))}

          {!isEmpty && <path d={areaPath} className={styles.area} />}
          {!isEmpty && <path d={linePath} className={styles.line} />}

          {points.map((point, index) => (
            <text key={point.key} x={xAt(index)} y={VIEW_HEIGHT - 12} className={styles.axisLabel} textAnchor="middle">
              {point.label}
            </text>
          ))}

          {!isEmpty && activeIndex !== null && (
            <line
              x1={xAt(activeIndex)}
              x2={xAt(activeIndex)}
              y1={PLOT_TOP - 6}
              y2={PLOT_BOTTOM}
              className={styles.crosshair}
            />
          )}

          {!isEmpty && (
            <circle cx={xAt(readIndex)} cy={yAt(active?.value ?? 0)} r="5" className={styles.marker} />
          )}

          {/* At rest the line is direct-labelled at its end, so the latest
              value is readable without hovering. A point at the top of the
              scale takes its label below the marker rather than clipped
              against the plot edge. */}
          {!isEmpty && activeIndex === null && (
            <text
              x={xAt(lastIndex)}
              y={
                yAt(points[lastIndex].value) - 14 < PLOT_TOP
                  ? yAt(points[lastIndex].value) + 22
                  : yAt(points[lastIndex].value) - 14
              }
              className={styles.endLabel}
              textAnchor="middle"
            >
              {points[lastIndex].value}
            </text>
          )}

          {/* Full-height hit bands: the reader aims at a month, not at a 2px line. */}
          {points.map((point, index) => (
            <rect
              key={`hit-${point.key}`}
              x={xAt(index) - stepX / 2}
              y={PLOT_TOP - 8}
              width={stepX || PLOT_RIGHT - PLOT_LEFT}
              height={PLOT_BOTTOM - PLOT_TOP + 8}
              className={styles.hitBand}
            />
          ))}
        </svg>

        {!isEmpty && activeIndex !== null && active && (
          <div
            className={styles.tooltip}
            style={{ left: `${(xAt(readIndex) / VIEW_WIDTH) * 100}%` }}
            aria-hidden="true"
          >
            <span className={styles.tooltipValue}>{active.value}</span>
            <span className={styles.tooltipLabel}>
              <span className={styles.tooltipKey} />
              {seriesLabel} · {active.fullLabel}
            </span>
          </div>
        )}

        {isEmpty && <p className={styles.empty}>{emptyLabel}</p>}
      </div>

      {/* The chart's table twin: every plotted value, reachable without hover. */}
      <table id={tableId} className={styles.srOnly}>
        <caption>{seriesLabel} by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">{seriesLabel}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={`row-${point.key}`}>
              <th scope="row">{point.fullLabel}</th>
              <td>{point.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
