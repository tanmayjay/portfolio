import { Great_Vibes } from 'next/font/google';
import Link from 'next/link';

import { getNavigationItems } from '@/lib/data/navigation';
import { getProfile } from '@/lib/data/profile';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { HeaderNav } from './header-nav';

// Closest free alternative to Ketiketa "The Rich Jullietta" —
// luxurious high-contrast script. Swap to next/font/local when the
// licensed .woff2 is available in public/fonts/.
const richJulliettaAlt = Great_Vibes({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

export async function Header() {
  const [navItems, profile, user] = await Promise.all([
    getNavigationItems(),
    getProfile(),
    getCurrentUser(),
  ]);
  const siteName = profile?.name ?? 'Tanmay Kirtania';
  const nickname = profile?.nickname?.trim() || null;

  return (
    <header className="border-b border-border">
      <nav className="mx-auto flex max-w-[1100px] items-center gap-4 px-6 py-6 sm:px-8 lg:px-10">
        <Link
          href="/"
          className={`group flex items-baseline gap-2.5 ${richJulliettaAlt.className} leading-none tracking-wide transition-opacity hover:opacity-80`}
          aria-label={`${siteName}${nickname ? ` — aka ${nickname}` : ''} — home`}
        >
          <span className="text-[30px] text-text">{siteName}</span>
          {nickname && nickname.toLowerCase() !== siteName.toLowerCase() && (
            <span className="hidden sm:inline-flex items-center rounded-full border border-border bg-bg-raised px-2 py-0.5 font-mono text-[11px] tracking-wide text-text-muted group-hover:border-text-faint">
              aka {nickname}
            </span>
          )}
        </Link>

        <div className="ml-auto flex items-center gap-5 sm:gap-7 text-[13.5px] leading-none">
          <HeaderNav items={navItems} />
          {user && (
            <Link
              href="/admin"
              aria-label="Visit Admin Dashboard"
              className="group relative ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-105 hover:border-green/40 hover:bg-green/10 hover:text-green"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
              <span className="pointer-events-none absolute left-1/2 top-[calc(100%+8px)] hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-[#1e1e21] px-2.5 py-1 font-mono text-[11px] tracking-wide text-text-muted shadow-lg group-hover:block">
                Visit Admin Dashboard
              </span>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
