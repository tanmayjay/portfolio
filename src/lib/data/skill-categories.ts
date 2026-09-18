import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type SkillCategory = Tables<'skill_categories'>;

/** Fallback category for skills orphaned by a category delete. Label is `Other`. */
export const UNCATEGORIZED_SLUG = 'uncategorized';

export async function getSkillCategories(): Promise<SkillCategory[]> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('skill_categories')
      .select('*')
      .order('display_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
