/**
 * Saves a Blob as a file download. Auth-gated files can't be plain
 * `<a href>` links (a link can't send the Bearer header), so they are
 * fetched as a blob and handed to the browser through a temporary object URL.
 * @param {Blob} blob
 * @param {string} fileName
 */
export function saveBlob(blob, fileName) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
