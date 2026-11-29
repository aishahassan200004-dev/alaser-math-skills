/**
 * Returns true when the site is opened in an editing context
 * (localhost, Lovable preview/dev URLs, or with ?admin=1),
 * and false on the published production domain.
 */
export function isSiteEditMode(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  if (h === "localhost" || h === "127.0.0.1") return true;
  if (h.includes("id-preview") || h.includes("-dev.")) return true;
  return new URLSearchParams(window.location.search).has("admin");
}
