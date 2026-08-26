/** Minimal HTML escaping for values interpolated into email templates. */
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function escapeHtmlMultiline(value: string) {
  return escapeHtml(value).replace(/\n/g, "<br/>");
}
