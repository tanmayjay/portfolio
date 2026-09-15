import { createStaticClient } from '@/lib/supabase/static';

export async function getPostCategories(postId: string) {
  try {
    const supabase = createStaticClient();
    const { data } = await supabase
      .from('post_categories')
      .select('categories(*)')
      .eq('post_id', postId);
    return (data ?? [])
      .map(
        (r) =>
          (r as unknown as { categories: { id: string; name: string; slug: string } }).categories,
      )
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function getPostTags(postId: string) {
  try {
    const supabase = createStaticClient();
    const { data } = await supabase.from('post_tags').select('tags(*)').eq('post_id', postId);
    return (data ?? [])
      .map((r) => (r as unknown as { tags: { id: string; name: string; slug: string } }).tags)
      .filter(Boolean);
  } catch {
    return [];
  }
}
