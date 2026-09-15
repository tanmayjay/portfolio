import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { getCategories } from '@/lib/data/categories';
import { getTags } from '@/lib/data/tags';

import { createPostAction } from '../actions';
import { PostForm } from '../post-form';

export default async function NewPostPage() {
  await requireAdmin();
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);
  return (
    <div>
      <Link href="/admin/posts" className="text-sm text-text-faint hover:text-text">
        ← Posts
      </Link>
      <h1 className="mt-2 font-display text-xl text-text">New post</h1>
      <PostForm
        categories={categories}
        tags={tags}
        initialCategoryIds={[]}
        initialTagIds={[]}
        action={createPostAction}
      />
    </div>
  );
}
