import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type Profile = Tables<'profiles'>;

export async function getProfile(): Promise<Profile | null> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase.from('profiles').select('*').limit(1).maybeSingle();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}
