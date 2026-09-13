import { createClient } from '@/lib/supabase/server';
import type { Tables } from '@/types/database';

export type Category = Tables<'categories'>;

export async function getCategories(): Promise<Category[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('categories').select('*').eq('slug', slug).maybeSingle();
    if (errorOrNull(data)) return null;
    return data;
  } catch {
    return null;
  }
}

function errorOrNull<T>(v: T | null): boolean {
  return !v;
}
