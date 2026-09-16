import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { UpvoteButton } from '@/components/blog/upvote-button';
import { EditorCard } from '@/components/public/editor-card';
import { SupportBanner } from '@/components/public/support-banner';
import { createStaticClient } from '@/lib/supabase/static';
import { getCategories } from '@/lib/data/categories';
import { getTagsForPosts } from '@/lib/data/post-taxonomies';
import { resolveCardFilename } from '@/lib/card-filename';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Notes from production — WordPress, Postgres, and systems.',
};

const PAGE_SIZE = 9;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { category: categorySlug, page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1);
  const categories = await getCategories();

  const supabase = createStaticClient();
  let query = supabase
    .from('posts')
    .select(
      'id, slug, title, excerpt, featured_image_url, published_at, created_at, card_filename, show_image',
      {
        count: 'exact',
      },
    )
    .eq('status', 'published');

  // Category filter via join table
  let filteredIds: string[] | null = null;
  if (categorySlug) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .maybeSingle();
    if (cat) {
      const { data: links } = await supabase
        .from('post_categories')
        .select('post_id')
        .eq('category_id', cat.id);
      filteredIds = (links ?? []).map((r) => r.post_id);
      if (filteredIds.length === 0) {
        // Force empty result
        query = query.in('id', ['00000000-0000-0000-0000-000000000000']);
      } else {
        query = query.in('id', filteredIds);
      }
    }
  }

  query = query
    .order('published_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const { data: posts, count } = await query;
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  let upvoteCounts = new Map<string, number>();
  try {
    const { getUpvoteCounts } = await import('@/lib/data/upvotes');
    upvoteCounts = await getUpvoteCounts((posts ?? []).map((p) => p.id));
  } catch {}

  const tagsByPost = await getTagsForPosts((posts ?? []).map((p) => p.id));

  return (
    <>
      <Container className="py-12">
        <div className="border-b border-border pb-8">
          <div className="text-[13px] text-[var(--accent-blog)]">Writing</div>
          <h1 className="mt-2 font-display text-[36px] text-text">Notes from production</h1>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/blog"
              className={`rounded-full border px-3.5 py-1.5 text-xs ${!categorySlug ? 'bg-[var(--accent-blog)] border-[var(--accent-blog)] text-bg' : 'border-border text-text-muted hover:text-text'}`}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/blog?category=${c.slug}`}
                className={`rounded-full border px-3.5 py-1.5 text-xs ${categorySlug === c.slug ? 'bg-[var(--accent-blog)] border-[var(--accent-blog)] text-bg' : 'border-border text-text-muted hover:text-text'}`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(posts ?? []).map((post) => (
            <EditorCard
              key={post.id}
              filename={resolveCardFilename(post.card_filename, post.slug)}
              title={post.title}
              href={`/blog/${post.slug}`}
              description={post.excerpt}
              descriptionLines={2}
              imageUrl={post.featured_image_url}
              artSeed={post.slug}
              accentVar="var(--accent-blog)"
              showImage={post.show_image}
              chips={(tagsByPost.get(post.id) ?? []).map((t) => t.name)}
              meta={
                <div className="mt-1.5 font-mono text-[11.5px] text-text-faint">
                  {post.published_at
                    ? new Date(post.published_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : ''}
                </div>
              }
              footerExtra={
                <UpvoteButton
                  postId={post.id}
                  slug={post.slug}
                  initialUpvotes={upvoteCounts.get(post.id) ?? 0}
                  initialVoted={false}
                  compact
                />
              }
            />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-10 flex justify-center gap-2 font-mono text-xs">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/blog${categorySlug ? `?category=${categorySlug}&` : '?'}page=${p}`}
                className={`flex h-8 w-8 items-center justify-center rounded-md border ${p === page ? 'bg-[var(--accent-blog)] border-[var(--accent-blog)] text-bg' : 'border-border text-text-muted hover:text-text'}`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}

        {(posts ?? []).length === 0 && (
          <div className="mt-8 text-center text-sm text-text-faint">
            No posts in this category yet.
          </div>
        )}
      </Container>
      <SupportBanner />
    </>
  );
}
