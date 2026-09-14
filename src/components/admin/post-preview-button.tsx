'use client';

import { useCallback } from 'react';

export function PostPreviewButton({ id }: { id: string }) {
  const onClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      // Collect current form values — hidden content input is synced
      // synchronously on every keystroke (hiddenRef), so unsaved edits
      // are captured even before React state flushes.
      const contentInput = document.querySelector(
        'input[name="content"]',
      ) as HTMLInputElement | null;
      const form = (contentInput?.closest('form') ??
        document.querySelector('form')) as HTMLFormElement | null;
      const getVal = (name: string) => {
        if (name === 'content' && contentInput) return contentInput.value ?? '';
        const el = form?.querySelector(`[name="${name}"]`) as
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
        return el?.value ?? '';
      };
      const snapshot = {
        title: getVal('title'),
        slug: getVal('slug'),
        excerpt: getVal('excerpt'),
        content: getVal('content'),
        featured_image_url: getVal('featured_image_url'),
        status: getVal('status') || 'draft',
      };
      try {
        localStorage.setItem(`preview-post-${id}`, JSON.stringify(snapshot));
      } catch {}
      window.open(`/admin/posts/${id}/preview?unsaved=1`, '_blank', 'noopener');
    },
    [id],
  );

  return (
    <a
      href={`/admin/posts/${id}/preview`}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-1.5 rounded-md border border-border bg-bg-card px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-green/40 hover:bg-green/10 hover:text-green"
    >
      Preview post
      <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
        ↗
      </span>
    </a>
  );
}
