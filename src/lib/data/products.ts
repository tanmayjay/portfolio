import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type Product = Tables<'products'>;

export async function getProducts(): Promise<Product[]> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('display_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}
