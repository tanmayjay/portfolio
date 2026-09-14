import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type Experience = Tables<'experiences'>;

export async function getExperiences(): Promise<Experience[]> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('experiences')
      .select('*')
      .order('display_order', { ascending: true })
      .order('start_date', { ascending: false });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
