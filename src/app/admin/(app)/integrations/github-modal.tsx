'use client';

import { useEffect } from 'react';

import { GitHubForm } from './github-form';
import type { GitHubSummary } from './integrations-client';

export function GitHubModal({
  summary,
  onClose,
  onChanged,
}: {
  summary: GitHubSummary;
  onClose: () => void;
  onChanged: (next: GitHubSummary) => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="GitHub integration"
        className="w-full max-w-md rounded-[12px] border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-[16px] text-text">GitHub</h2>
            <p className="mt-1 text-[12.5px] leading-5 text-text-muted">
              Powers the “Currently building” panel: pinned repos, contributions, languages and
              activity.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
          >
            ✕
          </button>
        </div>
        <div className="mt-5">
          <GitHubForm summary={summary} onClose={onClose} onChanged={onChanged} />
        </div>
      </div>
    </div>
  );
}
