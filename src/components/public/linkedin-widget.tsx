import Link from 'next/link';

import type { Profile } from '@/lib/data/profile';

export function LinkedInWidget({ profile }: { profile: Profile | null }) {
  const url = profile?.linkedin_url?.trim();
  // Fallback to generic LinkedIn if profile has no URL — still renders a card
  // so the two-card layout stays balanced.
  const href = url || 'https://www.linkedin.com';
  const name = profile?.name?.trim() || 'Tanmay Kirtania';
  const headline =
    profile?.headline?.trim() || 'Senior Software Engineer — WordPress & WooCommerce';
  const handle = (() => {
    if (!url) return null;
    try {
      const u = new URL(url);
      const parts = u.pathname.split('/').filter(Boolean);
      return parts[parts.length - 1] || null;
    } catch {
      return url.split('/').filter(Boolean).pop() || null;
    }
  })();

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,#0a66c2_18%,var(--border))]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, #0a66c2 7%, transparent), transparent 55%)',
        }}
      />
      <div className="relative flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0a66c2] text-white">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.777 13.019H3.56V9h3.554v11.452z" />
          </svg>
        </div>
        <div>
          <div className="text-sm font-medium text-text">{name}</div>
          <span className="font-mono text-xs text-text-faint">
            {handle ? `LinkedIn · @${handle}` : 'LinkedIn'}
          </span>
        </div>
        <span
          aria-hidden
          className="ml-auto shrink-0 text-text-faint transition-transform group-hover:translate-x-0.5"
        >
          ↗
        </span>
      </div>
      <p className="relative mt-3 line-clamp-2 text-sm leading-6 text-text-muted">{headline}</p>
      <div className="relative mt-3 font-mono text-xs text-[#0a66c2]">View profile →</div>
    </Link>
  );
}
