import Link from 'next/link';

import { getProfile } from '@/lib/data/profile';

import { SocialIcon } from './social-icons';

export async function Footer() {
  const profile = await getProfile();
  const year = new Date().getFullYear();
  const name = profile?.name ?? 'Tanmay Kirtania';
  const nickname = profile?.nickname?.trim() || null;

  const links = [
    profile?.github_url && { key: 'github', label: 'GitHub', href: profile.github_url },
    profile?.linkedin_url && { key: 'linkedin', label: 'LinkedIn', href: profile.linkedin_url },
    profile?.twitter_url && { key: 'x', label: 'X', href: profile.twitter_url },
    profile?.facebook_url && { key: 'facebook', label: 'Facebook', href: profile.facebook_url },
    profile?.instagram_url && {
      key: 'instagram',
      label: 'Instagram',
      href: profile.instagram_url,
    },
    profile?.youtube_url && { key: 'youtube', label: 'YouTube', href: profile.youtube_url },
    profile?.wordpress_url && {
      key: 'wordpress',
      label: 'WordPress',
      href: profile.wordpress_url,
    },
    profile?.medium_url && { key: 'medium', label: 'Medium', href: profile.medium_url },
    profile?.devto_url && { key: 'devdotto', label: 'Dev.to', href: profile.devto_url },
    profile?.stackoverflow_url && {
      key: 'stackoverflow',
      label: 'Stack Overflow',
      href: profile.stackoverflow_url,
    },
    profile?.dribbble_url && { key: 'dribbble', label: 'Dribbble', href: profile.dribbble_url },
    profile?.upwork_url && { key: 'upwork', label: 'Upwork', href: profile.upwork_url },
    profile?.freelancer_url && {
      key: 'freelancer',
      label: 'Freelancer',
      href: profile.freelancer_url,
    },
    profile?.fiverr_url && { key: 'fiverr', label: 'Fiverr', href: profile.fiverr_url },
  ].filter(Boolean) as { key: string; label: string; href: string }[];

  return (
    <footer id="site-footer" className="border-t border-border">
      <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-5 px-6 py-12 text-center text-[13px] text-text-faint sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8 sm:text-left lg:px-10">
        <div className="text-[16px]">
          © {year} {name}
          {nickname && nickname.toLowerCase() !== name.toLowerCase() && (
            <span className="text-text-faint"> · aka {nickname}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:justify-end sm:gap-x-4 sm:gap-y-2">
          {links.length > 0 ? (
            links.map((l) => (
              <Link
                key={l.key}
                href={l.href}
                target="_blank"
                rel="me noopener noreferrer"
                aria-label={l.label}
                title={l.label}
                className="transition-all hover:-translate-y-0.5 hover:scale-110 hover:text-text"
              >
                <SocialIcon name={l.key} />
              </Link>
            ))
          ) : (
            <>
              <span aria-hidden="true">
                <SocialIcon name="github" />
              </span>
              <span aria-hidden="true">
                <SocialIcon name="linkedin" />
              </span>
              <span aria-hidden="true">
                <SocialIcon name="x" />
              </span>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
