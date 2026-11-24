/**
 * Formats a number as INR currency (e.g. ₹1,200.00).
 * @param {number | string | null | undefined} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  const value = Number(amount);
  if (amount === null || amount === undefined || Number.isNaN(value)) return '-';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formats an ISO date string as a readable date (e.g. 21 Sep 2026).
 * @param {string | null | undefined} value
 * @returns {string}
 */
export function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Extracts the API error message from an Axios error whose response body
 * was fetched as a Blob (e.g. a `responseType: 'blob'` request that
 * actually returned a JSON error instead of a file).
 * @param {Blob | undefined} blob
 * @returns {Promise<string | null>}
 */
export async function parseBlobErrorMessage(blob) {
  if (!blob) return null;
  try {
    const text = await blob.text();
    return JSON.parse(text)?.error ?? null;
  } catch {
    return null;
  }
}
