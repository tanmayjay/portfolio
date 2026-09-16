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

export type PostTag = { id: string; name: string; slug: string };

/**
 * Tags for a set of posts, grouped by post id.
 * Returns an empty map on any failure — chips never block a page.
 */
export async function getTagsForPosts(ids: string[]): Promise<Map<string, PostTag[]>> {
  const empty = new Map<string, PostTag[]>();
  if (ids.length === 0) return empty;
  try {
    const supabase = createStaticClient();
    const { data } = await supabase.from('post_tags').select('post_id, tags(*)').in('post_id', ids);
    const grouped = new Map<string, PostTag[]>();
    for (const row of data ?? []) {
      const r = row as unknown as { post_id: string; tags: PostTag | null };
      if (!r.post_id || !r.tags) continue;
      const list = grouped.get(r.post_id) ?? [];
      list.push(r.tags);
      grouped.set(r.post_id, list);
    }
    return grouped;
  } catch {
    return empty;
  }
}
