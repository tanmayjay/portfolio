import { createClient } from '@/lib/supabase/server';
import type { Tables } from '@/types/database';

export type Tag = Tables<'tags'>;

export async function getTags(): Promise<Tag[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('tags').select('*').order('name');
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
