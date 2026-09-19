import { createStaticClient } from '@/lib/supabase/static';

export async function getSiteName(): Promise<string> {
  const brand = await getSiteBrand();
  return brand.siteName;
}

export async function getSiteBrand(): Promise<{ siteName: string; logoUrl: string | null }> {
  try {
    const supabase = createStaticClient();
    const { data } = await supabase
      .from('site_settings')
      .select('site_name, logo_url')
      .limit(1)
      .maybeSingle();
    const logoUrl = data?.logo_url?.trim() || null;
    if (data?.site_name?.trim()) return { siteName: data.site_name, logoUrl };
    const { data: profile } = await supabase.from('profiles').select('name').limit(1).maybeSingle();
    if (profile?.name?.trim()) return { siteName: profile.name, logoUrl };
    return { siteName: 'Tanmay Kirtania', logoUrl };
  } catch {}
  return { siteName: 'Tanmay Kirtania', logoUrl: null };
}
