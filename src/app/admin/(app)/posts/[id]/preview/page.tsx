import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { Container } from '@/components/layout/container';
import { PostPreviewContent } from '@/components/admin/post-preview-content';

export default async function PostPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase.from('posts').select('*').eq('id', id).maybeSingle();
  if (!post) notFound();

  return (
    <Container className="py-10">
      <PostPreviewContent post={post} id={id} />
    </Container>
  );
}
