import Image from 'next/image';
import Link from 'next/link';

import { getNavigationItems } from '@/lib/data/navigation';
import { getProfile } from '@/lib/data/profile';
import { createStaticClient } from '@/lib/supabase/static';
import { FALLBACK_LOGO_URL } from '@/lib/brand/site-logo';
import { TITLE_FONTS, isScriptFont, isTitleFontKey } from '@/lib/brand/title-fonts';
import { HeaderChrome } from './header-chrome';
import { HeaderNav } from './header-nav';
import { AdminShortcut } from './admin-shortcut';

// Closest free alternative to Ketiketa "The Rich Jullietta" —
// luxurious high-contrast script. Swap to next/font/local when the
// licensed .woff2 is available in public/fonts/.
// (Script loader now lives in lib/brand/title-fonts.ts alongside the
// other selectable title fonts.)

export async function Header() {
  const [navItems, profile] = await Promise.all([getNavigationItems(), getProfile()]);
  const siteName = profile?.name ?? 'Tanmay Kirtania';

  // Header brand controls (site_settings). Defaults keep the current
  // name-only look; isolated read so DBs without migration 011 still work.
  // No uploaded logo falls back to /public so the mark always renders.
  let brandMode: 'logo' | 'name' | 'both' = 'name';
  let logoUrl: string = FALLBACK_LOGO_URL;
  let titleFontClass = TITLE_FONTS.signature.className;
  let isScript = true;
  try {
    const supabase = createStaticClient();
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
    <HeaderChrome>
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
              // SVGs bypass the optimizer; keep them unoptimized.
              unoptimized={/\.svg($|[?#])/i.test(logoUrl as string)}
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
          <AdminShortcut />
        </div>
      </nav>
    </HeaderChrome>
  );
}
