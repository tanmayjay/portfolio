'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { createClient } from '@/lib/supabase/client';

/**
 * Header shortcut to /admin, visible only with an active session.
 * Client-side check keeps the header (and layout) statically cacheable.
 */
export function AdminShortcut() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!cancelled && data.user) setVisible(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!visible) return null;

  return (
    <Link
      href="/admin"
      aria-label="Visit Admin Dashboard"
      className="group relative ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-105 hover:border-green/40 hover:bg-green/10 hover:text-green"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
      <span className="pointer-events-none absolute left-1/2 top-[calc(100%+8px)] hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-[#1e1e21] px-2.5 py-1 font-mono text-[11px] tracking-wide text-text-muted shadow-lg group-hover:block">
        Visit Admin Dashboard
      </span>
    </Link>
  );
}
