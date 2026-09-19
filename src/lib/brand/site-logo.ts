/** Canonical brand mark served from /public when no logo is uploaded. */
export const FALLBACK_LOGO_URL = '/logo.svg';

/** Trimmed uploaded logo URL, or the /public fallback when empty. */
export function resolveLogoUrl(value?: string | null): string {
  const trimmed = value?.trim();
  return trimmed || FALLBACK_LOGO_URL;
}
