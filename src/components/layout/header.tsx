import { Great_Vibes } from 'next/font/google';
import Link from 'next/link';

import { getNavigationItems } from '@/lib/data/navigation';
import { getProfile } from '@/lib/data/profile';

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
          {navItems.map((item) => {
            const isCv = item.href === '/cv' || item.label.toLowerCase() === 'cv';
            const isExternal = item.open_in_new_tab || item.item_type === 'external';
            // Anchor hashes must be absolute (/#about) so /blog#experience
            // navigates to home instead of staying on /blog
            const href = item.href.startsWith('#') ? `/${item.href}` : item.href;

            if (isCv) {
              return (
                <Link
                  key={item.id}
                  href={href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="hidden sm:inline-flex items-center rounded-full border border-border px-[18px] py-[9px] text-text-dim transition-colors hover:border-text-faint hover:text-text"
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <Link
                key={item.id}
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="hidden sm:inline-flex items-center text-text-muted transition-colors hover:text-text"
              >
                {item.label}
              </Link>
            );
          })}

          {/* Mobile: show CV only */}
          {(() => {
            const cv = navItems.find((n) => n.href === '/cv' || n.label.toLowerCase() === 'cv');
            if (!cv) return null;
            return (
              <Link
                href={cv.href}
                className="inline-flex sm:hidden items-center rounded-full border border-border px-4 py-2 text-[13px] text-text-dim"
              >
                {cv.label}
              </Link>
            );
          })()}
        </div>
      </nav>
    </header>
  );
}
