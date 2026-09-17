import type { Profile } from '@/lib/data/profile';

/**
 * Canonical ordered list of public profile URLs for SEO (`sameAs`).
 * Order matters: most identity-bearing profiles first.
 */
type SocialFields = Pick<
  Profile,
  | 'github_url'
  | 'linkedin_url'
  | 'twitter_url'
  | 'facebook_url'
  | 'instagram_url'
  | 'youtube_url'
  | 'wordpress_url'
  | 'medium_url'
  | 'devto_url'
  | 'stackoverflow_url'
  | 'dribbble_url'
  | 'upwork_url'
  | 'freelancer_url'
  | 'fiverr_url'
  | 'website_url'
  | 'buymeacoffee_url'
  | 'patreon_url'
  | 'github_sponsors_url'
>;

export function profileSameAs(profile: Partial<SocialFields> | null): string[] {
  if (!profile) return [];
  return [
    profile.github_url,
    profile.linkedin_url,
    profile.twitter_url,
    profile.facebook_url,
    profile.instagram_url,
    profile.youtube_url,
    profile.wordpress_url,
    profile.medium_url,
    profile.devto_url,
    profile.stackoverflow_url,
    profile.dribbble_url,
    profile.upwork_url,
    profile.freelancer_url,
    profile.fiverr_url,
    profile.website_url,
    profile.buymeacoffee_url,
    profile.patreon_url,
    profile.github_sponsors_url,
  ]
    .map((u) => u?.trim())
    .filter((u): u is string => !!u);
}

/** Extract `@handle` from a social profile URL (last path segment). */
export function socialHandle(url: string | null | undefined): string | null {
  const raw = url?.trim();
  if (!raw) return null;
  try {
    const parts = new URL(raw).pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] ?? null;
  } catch {
    return raw.split('/').filter(Boolean).pop() ?? null;
  }
}

/** Site-wide `Person` JSON-LD with social `sameAs` links. */
export function personJsonLd(
  profile:
    | (Partial<Pick<Profile, 'name' | 'nickname' | 'headline' | 'profile_image_url'>> &
        Partial<SocialFields>)
    | null,
  siteUrl: string,
): Record<string, unknown> {
  const sameAs = profileSameAs(profile);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile?.name?.trim() || 'Tanmay Kirtania',
    alternateName: profile?.nickname?.trim() || undefined,
    jobTitle: profile?.headline?.trim() || undefined,
    url: siteUrl,
    image: profile?.profile_image_url?.trim() || undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  };
}

export function organizationJsonLd(siteUrl: string, logoUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Tanmay Kirtania',
    url: siteUrl,
    logo: logoUrl,
  };
}

export function websiteJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Tanmay Kirtania',
    url: siteUrl,
  };
}
