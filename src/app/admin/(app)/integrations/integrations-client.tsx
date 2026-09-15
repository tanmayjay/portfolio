'use client';

import { useState } from 'react';

import { GitHubModal } from './github-modal';

export type GitHubSummary = {
  username: string | null;
  connected: boolean;
  updatedAt: string | null;
};

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-hidden
    >
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.1-.5 2V21" />
    </svg>
  );
}

export function IntegrationsClient({ github }: { github: GitHubSummary }) {
  const [open, setOpen] = useState(false);
  // Local override after save/disconnect; server props are the source of truth on load.
  const [summary, setSummary] = useState(github);

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-border bg-bg-card p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--green)_22%,var(--border))]"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(420px circle at 0% 0%, color-mix(in srgb, var(--green) 7%, transparent), transparent 58%)',
          }}
        />
        <div className="relative flex items-start justify-between gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-bg-raised text-text">
            <GitHubIcon className="h-5 w-5" />
          </span>
          {summary.connected ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-green/30 bg-green/[0.08] px-2.5 py-1 font-mono text-[10.5px] tracking-wide text-green">
              <span className="h-1.5 w-1.5 rounded-full bg-green" aria-hidden />
              Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-raised px-2.5 py-1 font-mono text-[10.5px] tracking-wide text-text-faint">
              <span className="h-1.5 w-1.5 rounded-full bg-text-faint" aria-hidden />
              Not connected
            </span>
          )}
        </div>
        <span className="relative mt-4 font-display text-[15px] text-text">GitHub</span>
        <span className="relative mt-1 text-[12.5px] leading-5 text-text-muted">
          {summary.connected && summary.username
            ? `Pinned repos, contributions & activity for @${summary.username}. Click to manage.`
            : 'Pinned repos, contributions & activity on the homepage. Click to connect.'}
        </span>
        <span className="relative mt-4 font-mono text-[11.5px] text-text-faint transition-colors group-hover:text-green">
          {summary.connected ? 'Manage connection →' : 'Connect →'}
        </span>
      </button>

      {open && (
        <GitHubModal summary={summary} onClose={() => setOpen(false)} onChanged={setSummary} />
      )}
    </div>
  );
}
