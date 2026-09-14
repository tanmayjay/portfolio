import { createStaticClient } from '@/lib/supabase/static';
import type { Tables } from '@/types/database';

export type Post = Tables<'posts'>;

export async function getPublishedPosts(limit = 10): Promise<Post[]> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}
