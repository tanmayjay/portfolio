import Link from 'next/link';

import { getProfile } from '@/lib/data/profile';

export async function Footer() {
  const profile = await getProfile();
  const year = new Date().getFullYear();
  const name = profile?.name ?? 'Tanmay Kirtania';
  const nickname = profile?.nickname?.trim() || null;

  const links = [
    profile?.github_url && { label: 'GitHub', href: profile.github_url },
    profile?.linkedin_url && { label: 'LinkedIn', href: profile.linkedin_url },
    profile?.twitter_url && { label: 'X', href: profile.twitter_url },
    profile?.facebook_url && { label: 'Facebook', href: profile.facebook_url },
    profile?.instagram_url && {
      label: 'Instagram',
      href: profile.instagram_url,
    },
    profile?.youtube_url && { label: 'YouTube', href: profile.youtube_url },
    profile?.wordpress_url && {
      label: 'WordPress',
      href: profile.wordpress_url,
    },
    profile?.medium_url && { label: 'Medium', href: profile.medium_url },
    profile?.devto_url && { label: 'Dev.to', href: profile.devto_url },
    profile?.stackoverflow_url && {
      label: 'Stack Overflow',
      href: profile.stackoverflow_url,
    },
    profile?.dribbble_url && { label: 'Dribbble', href: profile.dribbble_url },
    profile?.buymeacoffee_url && {
      label: 'Buy Me a Coffee',
      href: profile.buymeacoffee_url,
    },
    profile?.patreon_url && { label: 'Patreon', href: profile.patreon_url },
    profile?.github_sponsors_url && {
      label: 'GitHub Sponsors',
      href: profile.github_sponsors_url,
    },
    profile?.website_url && { label: 'Website', href: profile.website_url },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-6 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10 text-[13px] text-text-faint">
        <div>
          © {year} {name}
          {nickname && nickname.toLowerCase() !== name.toLowerCase() && (
            <span className="text-text-faint"> · aka {nickname}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {links.length > 0 ? (
            links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                target="_blank"
                rel="me noopener noreferrer"
                className="hover:text-text-muted transition-colors"
              >
                {l.label}
              </Link>
            ))
          ) : (
            <>
              <span>GitHub</span>
              <span>LinkedIn</span>
              <span>X</span>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
