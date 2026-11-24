import dayjs from 'dayjs';

/**
 * Buckets records into the last `months` calendar months by one of their
 * date fields, oldest first. Months with no records are kept as zeroes so
 * the x-axis stays evenly spaced and never implies missing time.
 * @param {Array<object>} records
 * @param {string} dateKey - the ISO date field to bucket on (e.g. 'submittedAt')
 * @param {number} [months]
 * @returns {Array<{ key: string, label: string, fullLabel: string, value: number }>}
 */
export function buildMonthlySeries(records = [], dateKey, months = 6) {
  const firstMonth = dayjs().startOf('month').subtract(months - 1, 'month');

  const buckets = Array.from({ length: months }, (_, index) => {
    const month = firstMonth.add(index, 'month');
    return {
      key: month.format('YYYY-MM'),
      label: month.format('MMM'),
      fullLabel: month.format('MMMM YYYY'),
      value: 0,
    };
  });

  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));

  records.forEach((record) => {
    const value = record?.[dateKey];
    if (!value) return;
    const bucket = byKey.get(dayjs(value).format('YYYY-MM'));
    if (bucket) bucket.value += 1;
  });

  return buckets;
}

/**
 * Counts records dated in the calendar month `monthsAgo` months back.
 * @param {Array<object>} records
 * @param {string} dateKey
 * @param {number} [monthsAgo] - 0 = this month, 1 = last month
 * @returns {number}
 */
export function countInMonth(records = [], dateKey, monthsAgo = 0) {
  const month = dayjs().startOf('month').subtract(monthsAgo, 'month').format('YYYY-MM');
  return records.filter((record) => {
    const value = record?.[dateKey];
    return value && dayjs(value).format('YYYY-MM') === month;
  }).length;
}

/**
 * Rounds an axis maximum up to a clean number and returns evenly spaced
 * ticks for it. `integer` keeps the step at 1 or more, so a count axis
 * never offers to show "1.5 claims".
 * @param {number} maxValue
 * @param {{ tickCount?: number, integer?: boolean }} [options]
 * @returns {{ max: number, ticks: number[] }}
 */
export function niceScale(maxValue, { tickCount = 4, integer = false } = {}) {
  const safeMax = Math.max(Number(maxValue) || 0, 1);
  const rawStep = safeMax / tickCount;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const candidates = [1, 2, 2.5, 5, 10].map((multiplier) => multiplier * magnitude);
  const rawNiceStep = candidates.find((candidate) => candidate >= rawStep) ?? magnitude * 10;
  const step = integer ? Math.max(1, Math.round(rawNiceStep)) : rawNiceStep;
  const max = Math.ceil(safeMax / step) * step;

  const ticks = [];
  for (let value = 0; value <= max + step / 1000; value += step) {
    ticks.push(Number(value.toFixed(2)));
  }

  return { max, ticks };
}
