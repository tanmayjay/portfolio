import { createHash } from 'node:crypto';

import { headers } from 'next/headers';

import { createStaticClient } from '@/lib/supabase/static';
import { createServiceRoleClient } from '@/lib/supabase/server';

/** Server-side voter identity: SHA-256(IP + user-agent). Never trusts client input. */
export async function getVoterHash(): Promise<string> {
  const h = await headers();
  const forwarded = h.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() || h.get('x-real-ip')?.trim() || 'unknown';
  const ua = h.get('user-agent')?.trim() || 'unknown';
  return createHash('sha256').update(`${ip}|${ua}`).digest('hex');
}

/** Public aggregate counts for a batch of posts (single RPC, no hashes exposed). */
export async function getUpvoteCounts(postIds: string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (postIds.length === 0) return counts;
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase.rpc('post_upvote_counts', { pids: postIds });
    if (error || !data) return counts;
    for (const row of data as { post_id: string; upvotes: number }[]) {
      counts.set(row.post_id, Number(row.upvotes));
    }
  } catch {
    // counts stay empty — UI falls back to 0
  }
  return counts;
}

/** Current visitor's vote state for one post (privileged read, server-only). */
export async function getPostUpvoteState(
  postId: string,
): Promise<{ upvotes: number; voted: boolean }> {
  try {
    const supabase = await createServiceRoleClient();
    const voterHash = await getVoterHash();
    const [{ count }, voted] = await Promise.all([
      supabase
        .from('post_upvotes')
        .select('id', { count: 'exact', head: true })
        .eq('post_id', postId),
      supabase
        .from('post_upvotes')
        .select('id')
        .eq('post_id', postId)
        .eq('voter_hash', voterHash)
        .maybeSingle(),
    ]);
    return { upvotes: count ?? 0, voted: !!voted.data };
  } catch {
    return { upvotes: 0, voted: false };
  }
}
