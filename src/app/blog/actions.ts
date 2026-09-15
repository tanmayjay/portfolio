'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { createServiceRoleClient } from '@/lib/supabase/server';
import { getVoterHash } from '@/lib/data/upvotes';

const toggleSchema = z.object({
  postId: z.string().uuid(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9-]+$/),
});

export async function togglePostUpvote(
  postId: string,
  slug: string,
): Promise<{ upvotes: number; voted: boolean } | { error: string }> {
  const parsed = toggleSchema.safeParse({ postId, slug });
  if (!parsed.success) return { error: 'Invalid post.' };

  let supabase;
  try {
    supabase = await createServiceRoleClient();
  } catch {
    return { error: 'Voting is unavailable right now.' };
  }

  // Only published posts can be voted on.
  const { data: post } = await supabase
    .from('posts')
    .select('id')
    .eq('id', postId)
    .eq('status', 'published')
    .maybeSingle();
  if (!post) return { error: 'Post not found.' };

  const voterHash = await getVoterHash();
  const { data: existing } = await supabase
    .from('post_upvotes')
    .select('id')
    .eq('post_id', postId)
    .eq('voter_hash', voterHash)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from('post_upvotes').delete().eq('id', existing.id);
    if (error) return { error: 'Could not remove your vote.' };
  } else {
    const { error } = await supabase
      .from('post_upvotes')
      .insert({ post_id: postId, voter_hash: voterHash });
    if (error) {
      // Unique violation = already voted (double-click race) — treat as success.
      if (error.code !== '23505') return { error: 'Could not save your vote.' };
    }
  }

  const { count } = await supabase
    .from('post_upvotes')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', postId);

  revalidatePath(`/blog/${slug}`);
  revalidatePath('/blog');
  revalidatePath('/');

  return { upvotes: count ?? 0, voted: !existing };
}
