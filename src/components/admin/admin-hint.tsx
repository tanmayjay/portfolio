'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { createClient } from '@/lib/supabase/client';

/**
 * Admin-only empty-state hint for public pages. Renders nothing during SSR
 * (keeps pages static + leaks no /admin paths to crawlers/visitors) and
 * reveals itself after hydration only when a session exists.
 */
export function AdminHint({ text, href }: { text: string; href: string }) {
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
    <p className="mt-6 max-w-md rounded-md border border-dashed border-border px-3 py-2 font-mono text-[12px] text-text-faint">
      {text}{' '}
      <Link href={href} className="text-text-muted underline hover:text-text">
        Open admin →
      </Link>
    </p>
  );
}
