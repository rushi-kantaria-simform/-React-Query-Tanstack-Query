/**
 * @param {unknown} error - usually an AxiosError
 * @returns {number | undefined} the HTTP status, if the server answered at all
 */
export function getStatus(error) {
  return error?.response?.status;
}

/**
 * The API's own error text (`{ error: '...' }`) when it sent one, otherwise
 * the fallback. Network failures and timeouts have no response body.
 * @param {unknown} error
 * @param {string} [fallback]
 * @returns {string}
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.error || fallback;
}

/**
 * Whether retrying could possibly help. A 4xx means the request itself is
 * wrong (bad input, no permission, not found, already reviewed) - sending it
 * again gets the same answer, just slower. 5xx and network errors may be
 * transient.
 * @param {unknown} error
 */
export function isRetryable(error) {
  const status = getStatus(error);
  return !(status >= 400 && status < 500);
}
