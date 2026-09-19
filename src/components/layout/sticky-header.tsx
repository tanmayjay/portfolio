import { getProfile } from '@/lib/data/profile';
import { createStaticClient } from '@/lib/supabase/static';
import { FALLBACK_LOGO_URL } from '@/lib/brand/site-logo';
import { TITLE_FONTS, isScriptFont, isTitleFontKey } from '@/lib/brand/title-fonts';

import { StickyHeaderInner } from './sticky-header-inner';

/** Slim transparent header that takes over once the main header scrolls away. */
export async function StickyHeader() {
  let siteName = 'Tanmay Kirtania';
  try {
    const profile = await getProfile();
    if (profile?.name?.trim()) siteName = profile.name.trim();
  } catch {}

  // Same brand controls as the main header (Admin → Settings).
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
    <StickyHeaderInner
      siteName={siteName}
      showLogo={showLogo}
      showName={showName}
      logoUrl={logoUrl}
      titleFontClass={titleFontClass}
      isScript={isScript}
    />
  );
}
