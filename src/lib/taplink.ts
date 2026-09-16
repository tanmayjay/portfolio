// Shared Taplink helpers — used by admin validation and public rendering
// so the hostname allowlist lives in exactly one place.

const ALLOWLISTED_HOSTS = new Set(['taplink.cc', 'www.taplink.cc']);

export function parseTaplinkUrl(raw: string | null | undefined): URL | null {
  const value = raw?.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  if (!ALLOWLISTED_HOSTS.has(url.hostname.toLowerCase())) return null;
  return url;
}

/** Embed URL for the floating-widget iframe, or null when the stored value is not an allowed Taplink URL. */
export function toTaplinkEmbedUrl(raw: string | null | undefined): string | null {
  const url = parseTaplinkUrl(raw);
  if (!url) return null;
  url.searchParams.set('from', 'widget');
  return url.toString();
}

/** Zod-compatible check for the admin profile form. */
export function isAllowedTaplinkUrl(raw: string | null | undefined): boolean {
  if (!raw?.trim()) return true;
  return parseTaplinkUrl(raw) !== null;
}
