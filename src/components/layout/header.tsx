import Image from 'next/image';
import Link from 'next/link';

import { getNavigationItems } from '@/lib/data/navigation';
import { getProfile } from '@/lib/data/profile';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { createClient } from '@/lib/supabase/server';
import { TITLE_FONTS, isScriptFont, isTitleFontKey } from '@/lib/brand/title-fonts';
import { HeaderNav } from './header-nav';

// Closest free alternative to Ketiketa "The Rich Jullietta" —
// luxurious high-contrast script. Swap to next/font/local when the
// licensed .woff2 is available in public/fonts/.
// (Script loader now lives in lib/brand/title-fonts.ts alongside the
// other selectable title fonts.)

export async function Header() {
  const [navItems, profile, user] = await Promise.all([
    getNavigationItems(),
    getProfile(),
    getCurrentUser(),
  ]);
  const siteName = profile?.name ?? 'Tanmay Kirtania';

  // Header brand controls (site_settings). Defaults keep the current
  // name-only look; isolated read so DBs without migration 011 still work.
  let brandMode: 'logo' | 'name' | 'both' = 'name';
  let logoUrl: string | null = null;
  let titleFontClass = TITLE_FONTS.signature.className;
  let isScript = true;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('site_settings')
      .select('logo_url, header_brand_mode, header_title_font')
      .limit(1)
      .maybeSingle();
    if (data?.logo_url?.trim()) logoUrl = data.logo_url.trim();
    if (data?.header_brand_mode === 'logo' || data?.header_brand_mode === 'both') {
      brandMode = data.header_brand_mode;
    }
    if (data?.header_title_font && isTitleFontKey(data.header_title_font)) {
      titleFontClass = TITLE_FONTS[data.header_title_font].className;
      isScript = isScriptFont(data.header_title_font);
    }
  } catch {}
  const showLogo = (brandMode === 'logo' || brandMode === 'both') && !!logoUrl;
  const showName = brandMode === 'name' || brandMode === 'both' || !showLogo;

  return (
    <header className="border-b border-border">
      <nav className="mx-auto flex max-w-[1100px] items-center gap-4 px-6 py-6 sm:px-8 lg:px-10">
        <Link
          href="/"
          className={`group flex items-center gap-3 ${titleFontClass} leading-none tracking-wide transition-opacity hover:opacity-80`}
          aria-label={`${siteName} — home`}
        >
          {showLogo && (
            <Image
              src={logoUrl as string}
              alt=""
              width={80}
              height={80}
              className="h-10 w-10 shrink-0"
              unoptimized
              priority
            />
          )}
          {showName && (
            <span
              className={`text-[30px] leading-none text-text ${isScript ? 'translate-y-[0.1em]' : ''}`}
            >
              {siteName}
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
