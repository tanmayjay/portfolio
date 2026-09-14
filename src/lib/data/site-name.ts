import { createClient } from '@/lib/supabase/server';

export async function getSiteName(): Promise<string> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('site_settings')
      .select('site_name')
      .limit(1)
      .maybeSingle();
    if (data?.site_name?.trim()) return data.site_name;
    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .limit(1)
      .maybeSingle();
    if (profile?.name?.trim()) return profile.name;
  } catch {}
  return 'Tanmay Kirtania';
}
