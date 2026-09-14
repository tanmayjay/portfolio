import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type Service = Tables<'services'>;

export async function getServices(): Promise<Service[]> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_visible', true)
      .order('display_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
