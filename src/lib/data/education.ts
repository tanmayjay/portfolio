import { createClient } from '@/lib/supabase/server';
import type { Tables } from '@/types/database';

export type Education = Tables<'education'>;

export async function getEducation(): Promise<Education[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('display_order', { ascending: true })
      .order('start_date', { ascending: false });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
