import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { getCategories } from '@/lib/data/categories';
import { getTags } from '@/lib/data/tags';

import { updatePostAction } from '../../actions';
import { PostForm } from '../../post-form';
import { PostPreviewButton } from '@/components/admin/post-preview-button';

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: post }, categories, tags, { data: postCats }, { data: postTags }] =
    await Promise.all([
      supabase.from('posts').select('*').eq('id', id).maybeSingle(),
      getCategories(),
      getTags(),
      supabase.from('post_categories').select('category_id').eq('post_id', id),
      supabase.from('post_tags').select('tag_id').eq('post_id', id),
    ]);
  if (!post) notFound();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/posts" className="text-sm text-text-faint hover:text-text">
            ← Posts
          </Link>
          <h1 className="mt-2 font-display text-xl text-text">Edit post</h1>
        </div>
        <PostPreviewButton id={id} />
      </div>
      <PostForm
        post={post}
        categories={categories}
        tags={tags}
        initialCategoryIds={(postCats ?? []).map((r) => r.category_id)}
        initialTagIds={(postTags ?? []).map((r) => r.tag_id)}
        action={updatePostAction.bind(null, id)}
      />
    </div>
  );
}
