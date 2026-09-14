import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type SiteSettings = Tables<'site_settings'>;

export async function getSiteSettings(): Promise<SiteSettings | null> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}
