import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';

import { highlight } from 'sugar-high';
import { lang } from 'sugar-high/lang';

import { Container } from '@/components/layout/container';
import { CodeBlock, CodePre } from '@/components/blog/code-block';
import { ReadingProgress } from '@/components/blog/reading-progress';
import { UpvoteButton } from '@/components/blog/upvote-button';
import { SupportBanner } from '@/components/public/support-banner';
import { createStaticClient } from '@/lib/supabase/static';
import { profileSameAs } from '@/lib/seo/social';
import { readingTime, formatReadingTime } from '@/lib/utils/reading-time';

export const revalidate = 60;

export async function generateStaticParams() {
  const { createStaticClient } = await import('@/lib/supabase/static');
  const supabase = createStaticClient();
  const { data } = await supabase.from('posts').select('slug').eq('status', 'published');
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { createStaticClient } = await import('@/lib/supabase/static');
  const supabase = createStaticClient();
  const { data } = await supabase
    .from('posts')
    .select('title, excerpt, seo_title, seo_description, og_image_url, canonical_url')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (!data) return { title: 'Post not found' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const title = data.seo_title || data.title;
  const description = data.seo_description || data.excerpt || undefined;
  const images = data.og_image_url ? [data.og_image_url] : undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
    alternates: { canonical: data.canonical_url ?? `${siteUrl}/blog/${slug}` },
  };
}

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = createStaticClient();
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (!post) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const { data: profile } = await supabase
    .from('profiles')
    .select(
      'name, nickname, headline, profile_image_url, github_url, linkedin_url, twitter_url, website_url, buymeacoffee_url, patreon_url',
    )
    .maybeSingle();

  // Related: shared categories/tags (limit 3, exclude self)
  let related: Array<{ slug: string; title: string }> = [];
  try {
    const { data: catLinks } = await supabase
      .from('post_categories')
      .select('category_id')
      .eq('post_id', post.id);
    const catIds = (catLinks ?? []).map((r) => r.category_id);
    if (catIds.length > 0) {
      const { data: relatedIds } = await supabase
        .from('post_categories')
        .select('post_id')
        .in('category_id', catIds)
        .neq('post_id', post.id)
        .limit(10);
      const ids = [...new Set((relatedIds ?? []).map((r) => r.post_id))].slice(0, 3);
      if (ids.length > 0) {
        const { data: relatedPosts } = await supabase
          .from('posts')
          .select('slug, title')
          .in('id', ids)
          .eq('status', 'published');
        related = relatedPosts ?? [];
      }
    }
  } catch {}

  const minutes = readingTime(post.content ?? '');
  const { getPostUpvoteState } = await import('@/lib/data/upvotes');
  const upvoteState = await getPostUpvoteState(post.id);
  const authorSameAs = profileSameAs(profile);
  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.featured_image_url ?? post.og_image_url ?? undefined,
    datePublished: post.published_at ?? undefined,
    dateModified: post.updated_at ?? undefined,
    author: {
      '@type': 'Person',
      name: profile?.name ?? 'Tanmay Kirtania',
      alternateName: (profile as { nickname?: string | null })?.nickname ?? undefined,
      url: siteUrl,
      sameAs: authorSameAs.length > 0 ? authorSameAs : undefined,
    },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${siteUrl}/blog/${post.slug}` },
    ],
  };

  return (
    <>
      <ReadingProgress />
      <JsonLd data={blogPosting} />
      <JsonLd data={breadcrumb} />
      <Container className="py-8">
        <nav aria-label="Breadcrumb" className="text-xs text-text-faint">
          <Link
            href="/"
            className="text-text-muted transition-colors hover:text-text hover:underline"
          >
            Home
          </Link>{' '}
          /{' '}
          <Link
            href="/blog"
            className="text-text-muted transition-colors hover:text-text hover:underline"
          >
            Blog
          </Link>{' '}
          / <span aria-current="page">{post.title}</span>
        </nav>
        <div className="mx-auto mt-6 max-w-[720px]">
          <div className="font-mono text-xs text-[var(--accent-blog)]">Writing</div>
          <h1 className="mt-2 font-display text-[34px] leading-tight text-text">{post.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs text-text-faint">
            {post.published_at && (
              <span>
                {new Date(post.published_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            )}
            <span>·</span>
            <span>{formatReadingTime(minutes)}</span>
            {profile?.name && (
              <>
                <span>·</span>
                <span>{profile.name}</span>
              </>
            )}
          </div>
        </div>
        {post.featured_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.featured_image_url}
            alt={`${post.title} cover`}
            className="mx-auto mt-8 max-h-[340px] w-full max-w-[720px] rounded-xl object-cover"
          />
        )}
        <article className="prose mx-auto mt-8 max-w-[680px] leading-7 text-text-dim">
          {post.content ? (
            (() => {
              const raw = post.content.trim();
              const isHtml = /<(p|h[1-6]|ul|ol|blockquote|pre|img|a|hr|table)[\s>]/i.test(raw);
              if (isHtml) {
                // TipTap HTML — highlight <pre><code> blocks with sugar-high and
                // wrap in the themed .codeblock chrome (header + lang label),
                // exactly like the markdown CodeBlock. Strip script/style first.
                const strip = (s: string) =>
                  s
                    .replace(/<script[\s\S]*?<\/script>/gi, '')
                    .replace(/<style[\s\S]*?<\/style>/gi, '');
                const decode = (s: string) =>
                  s
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&amp;/g, '&')
                    .replace(/&quot;/g, '"')
                    .replace(/&#39;/g, "'");
                const wrapped = strip(raw).replace(
                  /<pre([^>]*)>([\s\S]*?)<\/pre>/gi,
                  (_: string, attrs: string, inner: string) => {
                    // Extract language from the inner <code class="language-…">
                    const innerLang =
                      /class="[^"]*language-([a-z0-9_-]+)[^"]*"/i.exec(inner)?.[1] ??
                      /class="[^"]*language-([a-z0-9_-]+)[^"]*"/i.exec(attrs)?.[1] ??
                      '';
                    const canonical =
                      (innerLang && (lang(innerLang) as string | null)) || innerLang || undefined;
                    // Pull raw code out of the inner <code>…</code>
                    const codeMatch = /<code[^>]*>([\s\S]*?)<\/code>/i.exec(inner);
                    const encoded = codeMatch ? codeMatch[1] : inner;
                    const text = decode(encoded.replace(/<[^>]+>/g, '')).replace(/\n$/, '');
                    let highlighted: string;
                    try {
                      highlighted = highlight(
                        text,
                        canonical
                          ? {
                              lang: canonical as Parameters<typeof highlight>[1] extends {
                                lang?: infer L;
                              }
                                ? L
                                : never,
                            }
                          : undefined,
                      );
                    } catch {
                      try {
                        highlighted = highlight(text);
                      } catch {
                        highlighted = text
                          .replace(/&/g, '&amp;')
                          .replace(/</g, '&lt;')
                          .replace(/>/g, '&gt;');
                      }
                    }
                    const html = highlighted || text;
                    const langLabel = canonical || innerLang;
                    const header = `<div class="codeblock-header" aria-hidden="true"><span class="codeblock-dot"></span><span class="codeblock-dot"></span><span class="codeblock-dot"></span><span class="codeblock-lang">${langLabel}</span></div>`;
                    return `<div class="codeblock">${header}<pre class="codeblock-pre"><code class="${innerLang ? `language-${innerLang}` : ''}">${html}</code></pre></div>`;
                  },
                );
                return <div dangerouslySetInnerHTML={{ __html: wrapped }} />;
              }
              return (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeSanitize]}
                  components={{ pre: CodePre, code: CodeBlock }}
                >
                  {post.content}
                </ReactMarkdown>
              );
            })()
          ) : (
            <p className="text-text-faint">No content yet.</p>
          )}
        </article>

        {/* Vote — minimal centered row, deliberately not a card like the author box below */}
        <div className="mx-auto mt-10 flex max-w-[680px] items-center justify-center gap-3">
          <span className="font-mono text-xs text-text-faint">Found this useful?</span>
          <UpvoteButton
            postId={post.id}
            slug={post.slug}
            initialUpvotes={upvoteState.upvotes}
            initialVoted={upvoteState.voted}
            votedKnown
          />
        </div>

        {/* Author */}
        <div className="mx-auto mt-10 flex max-w-[680px] items-center gap-4 rounded-[10px] border border-border bg-bg-card p-5">
          <Link
            href="/cv"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View CV (opens in new tab)"
            className="shrink-0 rounded-full transition-opacity hover:opacity-80"
          >
            {profile?.profile_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.profile_image_url}
                alt={profile.name ?? 'Author'}
                className="h-10 w-10 rounded-full border border-border object-cover"
                loading="lazy"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#3c4854] to-[#252d35]" />
            )}
          </Link>
          <div>
            <div className="text-sm text-text">{profile?.name ?? 'Tanmay Kirtania'}</div>
            <div className="text-xs text-text-faint">
              {profile?.headline ?? 'Full-stack engineer — WordPress & WooCommerce'}
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mx-auto mt-12 max-w-[720px] border-t border-border pt-8">
            <div className="text-xs text-[var(--accent-blog)]">Related</div>
            <h2 className="mt-2 font-display text-xl text-text">More reading</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/blog/${r.slug}`}
                  className="group relative overflow-hidden rounded-[10px] border border-border bg-bg-card p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-blog)_18%,var(--border))]"
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-blog) 7%, transparent), transparent 55%)',
                    }}
                  />
                  <div className="relative font-display text-sm text-text line-clamp-2">
                    {r.title}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
      <SupportBanner />
    </>
  );
}
