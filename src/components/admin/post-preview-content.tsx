'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { highlight } from 'sugar-high';
import { lang } from 'sugar-high/lang';

import { CodeBlock, CodePre } from '@/components/blog/code-block';

type PreviewPost = {
  title: string;
  excerpt: string | null;
  content: string | null;
  featured_image_url: string | null;
  status: string;
};

function renderHtmlContent(raw: string): string {
  const strip = (s: string) =>
    s.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  const decode = (s: string) =>
    s
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  return strip(raw).replace(
    /<pre([^>]*)>([\s\S]*?)<\/pre>/gi,
    (_: string, attrs: string, inner: string) => {
      const innerLang =
        /class="[^"]*language-([a-z0-9_-]+)[^"]*"/i.exec(inner)?.[1] ??
        /class="[^"]*language-([a-z0-9_-]+)[^"]*"/i.exec(attrs)?.[1] ??
        '';
      const canonical = (innerLang && (lang(innerLang) as string | null)) || innerLang || undefined;
      const codeMatch = /<code[^>]*>([\s\S]*?)<\/code>/i.exec(inner);
      const encoded = codeMatch ? codeMatch[1] : inner;
      const text = decode(encoded.replace(/<[^>]+>/g, '')).replace(/\n$/, '');
      let highlighted: string;
      try {
        highlighted = highlight(
          text,
          canonical
            ? {
                lang: canonical as Parameters<typeof highlight>[1] extends { lang?: infer L }
                  ? L
                  : never,
              }
            : undefined,
        );
      } catch {
        try {
          highlighted = highlight(text);
        } catch {
          highlighted = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
      }
      const html = highlighted || text;
      const langLabel = canonical || innerLang;
      const header = `<div class="codeblock-header" aria-hidden="true"><span class="codeblock-dot"></span><span class="codeblock-dot"></span><span class="codeblock-dot"></span><span class="codeblock-lang">${langLabel}</span></div>`;
      return `<div class="codeblock">${header}<pre class="codeblock-pre"><code class="${innerLang ? `language-${innerLang}` : ''}">${html}</code></pre></div>`;
    },
  );
}

function getUnsavedSnapshot(
  post: PreviewPost,
  id: string,
): { snap: Partial<PreviewPost> | null; hasUnsaved: boolean } {
  if (typeof window === 'undefined') return { snap: null, hasUnsaved: false };
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('unsaved')) return { snap: null, hasUnsaved: false };
    const raw = localStorage.getItem(`preview-post-${id}`);
    if (!raw) return { snap: null, hasUnsaved: false };
    return { snap: JSON.parse(raw) as Partial<PreviewPost>, hasUnsaved: true };
  } catch {
    return { snap: null, hasUnsaved: false };
  }
}

export function PostPreviewContent({ post, id }: { post: PreviewPost; id: string }) {
  const [display, setDisplay] = useState<PreviewPost>(() => {
    const { snap } = getUnsavedSnapshot(post, id);
    if (!snap) return post;
    return {
      ...post,
      title: snap.title?.trim() ? snap.title : post.title,
      excerpt: snap.excerpt ?? post.excerpt,
      content: snap.content ?? post.content,
      featured_image_url: snap.featured_image_url ?? post.featured_image_url,
      status: snap.status ?? post.status,
    };
  });
  const [isUnsaved, setIsUnsaved] = useState(() => getUnsavedSnapshot(post, id).hasUnsaved);

  // If the preview tab was opened before the snapshot was written (rare
  // race), pick it up on mount.
  useEffect(() => {
    if (isUnsaved) return;
    const { snap } = getUnsavedSnapshot(post, id);
    if (!snap) return;
    queueMicrotask(() => {
      setDisplay((prev) => ({
        ...prev,
        title: snap.title?.trim() ? snap.title : prev.title,
        excerpt: snap.excerpt ?? prev.excerpt,
        content: snap.content ?? prev.content,
        featured_image_url: snap.featured_image_url ?? prev.featured_image_url,
        status: snap.status ?? prev.status,
      }));
      setIsUnsaved(true);
    });
  }, [id, post, isUnsaved]);

  const article = useMemo(() => {
    const raw = display.content?.trim() ?? '';
    if (!raw) return <span className="text-text-faint">No content yet.</span>;
    const isHtml = /<(p|h[1-6]|ul|ol|blockquote|pre|img|a|hr|table)[\s>]/i.test(raw);
    if (isHtml) {
      const html = renderHtmlContent(raw);
      return <div dangerouslySetInnerHTML={{ __html: html }} />;
    }
    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{ pre: CodePre, code: CodeBlock }}
      >
        {raw}
      </ReactMarkdown>
    );
  }, [display.content]);

  return (
    <>
      <div
        className={`rounded-md border px-3 py-2 font-mono text-xs ${isUnsaved ? 'border-sky-500/30 bg-sky-500/10 text-sky-400' : 'border-amber-500/30 bg-amber-500/10 text-amber-500'}`}
      >
        {isUnsaved
          ? 'Unsaved preview — showing current editor state (not yet saved). Save to make it permanent.'
          : `Preview — never indexed. Published status: ${display.status}`}
      </div>
      <Link
        href="/admin/posts"
        className="mt-3 inline-block text-sm text-text-faint hover:text-text"
      >
        ← Back to posts
      </Link>
      <div className="mt-6">
        <div className="font-mono text-xs text-[var(--accent-blog)]">Preview</div>
        <h1 className="mt-2 font-display text-3xl text-text">{display.title}</h1>
        {display.excerpt && <p className="mt-3 max-w-[640px] text-text-muted">{display.excerpt}</p>}
        {display.featured_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={display.featured_image_url}
            alt=""
            className="mt-6 max-h-[340px] w-full rounded-xl object-cover"
          />
        )}
        <div className="prose prose-invert mt-8 max-w-none text-text-dim">{article}</div>
      </div>
    </>
  );
}
