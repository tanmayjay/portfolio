'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { signOutAction } from '@/app/admin/actions';

const TITLES: { match: string; title: string; hint: string }[] = [
  {
    match: '/admin/profile',
    title: 'Profile',
    hint: 'Identity, contact and social links',
  },
  {
    match: '/admin/settings',
    title: 'Site settings',
    hint: 'Site name, SEO defaults and branding',
  },
  {
    match: '/admin/theme',
    title: 'Theme & menu',
    hint: 'Accents, navigation and appearance',
  },
  {
    match: '/admin/posts',
    title: 'Posts',
    hint: 'Write, publish and organise articles',
  },
  {
    match: '/admin/categories',
    title: 'Categories & tags',
    hint: 'Taxonomy for the blog',
  },
  {
    match: '/admin/projects',
    title: 'Projects',
    hint: 'Selected work and case studies',
  },
  { match: '/admin/services', title: 'Services', hint: 'What you offer' },
  {
    match: '/admin/products',
    title: 'Products',
    hint: 'Beta, live and sunset products',
  },
  {
    match: '/admin/experience',
    title: 'Experience',
    hint: 'Roles and employment history',
  },
  {
    match: '/admin/education',
    title: 'Education',
    hint: 'Degrees and institutions',
  },
  {
    match: '/admin/skills',
    title: 'Skills',
    hint: 'Stack, tools and proficiency',
  },
  {
    match: '/admin/certifications',
    title: 'Certifications',
    hint: 'Credentials and issuers',
  },
  {
    match: '/admin/media',
    title: 'Media library',
    hint: 'Supabase Storage uploads',
  },
  { match: '/admin/cv', title: 'CV', hint: 'Printable page and PDF download' },
  { match: '/admin/messages', title: 'Messages', hint: 'Contact form inbox' },
  { match: '/admin/email', title: 'Email settings', hint: 'SMTP for contact notifications' },
];

export function Topbar({
  email,
  env,
  nickname,
  displayName,
  onMenuClick,
}: {
  email: string;
  env: string;
  nickname?: string | null;
  displayName?: string | null;
  onMenuClick?: () => void;
}) {
  const pathname = usePathname();
  const current =
    [...TITLES]
      .sort((a, b) => b.match.length - a.match.length)
      .find((t) => pathname.startsWith(t.match)) ??
    (pathname === '/admin'
      ? {
          title: nickname ? `Hi, ${nickname}` : 'Dashboard',
          hint: nickname
            ? `Welcome back, ${nickname} · Content at a glance`
            : 'Content at a glance',
        }
      : { title: 'Admin', hint: 'Manage site content' });

  return (
    <div className="flex h-16 shrink-0 items-center border-b border-border bg-[color-mix(in_srgb,var(--bg)_82%,black)]">
      <div className="flex w-full flex-wrap items-center gap-3 px-4 sm:px-8">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border text-text-muted transition-colors hover:border-text-faint hover:text-text lg:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              className="h-[18px] w-[18px]"
              aria-hidden
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        )}
        <div className="min-w-0">
          <div className="truncate font-display text-[17px] leading-tight text-text">
            {current.title}
          </div>
          <div className="mt-0.5 hidden text-[12px] text-text-faint sm:block">{current.hint}</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-full border border-border px-3 py-1.5 text-[12px] text-text-muted transition-colors hover:border-text-faint hover:text-text md:inline-flex"
          >
            View site ↗
          </Link>
          <span className="hidden max-w-[220px] truncate rounded-md border border-border bg-bg-raised px-2 py-1.5 font-mono text-[11px] text-text-faint lg:block">
            {displayName?.trim() || email}
          </span>
          <span className="hidden rounded-md border border-border px-2 py-1.5 font-mono text-[11px] uppercase tracking-wide text-text-faint min-[420px]:block">
            {env}
          </span>
          <form action={signOutAction}>
            <Button type="submit" variant="subtle" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
