import { Great_Vibes } from 'next/font/google';
import Link from 'next/link';

import { getNavigationItems } from '@/lib/data/navigation';
import { getProfile } from '@/lib/data/profile';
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
  const [navItems, profile] = await Promise.all([getNavigationItems(), getProfile()]);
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
        </div>
      </nav>
    </header>
  );
}
