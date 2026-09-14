import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { CodeBlock, CodePre } from '@/components/blog/code-block';
import { Container } from '@/components/layout/container';

export default async function PostPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase.from('posts').select('*').eq('id', id).maybeSingle();
  if (!post) notFound();

  return (
    <Container className="py-10">
      <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 font-mono text-xs text-amber-500">
        Preview — never indexed. Published status: {post.status}
      </div>
      <Link
        href="/admin/posts"
        className="mt-3 inline-block text-sm text-text-faint hover:text-text"
      >
        ← Back to posts
      </Link>
      <div className="mt-6">
        <div className="font-mono text-xs text-[var(--accent-blog)]">Preview</div>
        <h1 className="mt-2 font-display text-3xl text-text">{post.title}</h1>
        {post.excerpt && <p className="mt-3 max-w-[640px] text-text-muted">{post.excerpt}</p>}
        {post.featured_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.featured_image_url}
            alt=""
            className="mt-6 max-h-[340px] w-full rounded-xl object-cover"
          />
        )}
        <div className="prose prose-invert mt-8 max-w-none text-text-dim">
          {post.content ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSanitize]}
              components={{ pre: CodePre, code: CodeBlock }}
            >
              {post.content}
            </ReactMarkdown>
          ) : (
            <span className="text-text-faint">No content yet.</span>
          )}
        </div>
      </div>
    </Container>
  );
}
