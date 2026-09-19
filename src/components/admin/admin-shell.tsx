'use client';

import { useCallback, useEffect, useState } from 'react';

import { cn } from '@/lib/utils/cn';
import { Sidebar } from '@/components/admin/sidebar';
import { Topbar } from '@/components/admin/topbar';

const COLLAPSED_KEY = 'admin-sidebar-collapsed';

function readCollapsed(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

export function AdminShell({
  siteName,
  logoUrl,
  nickname,
  displayName,
  fullName,
  avatarUrl,
  email,
  env,
  unreadMessages,
  children,
}: {
  siteName: string;
  logoUrl?: string | null;
  nickname?: string | null;
  displayName?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
  email: string;
  env: string;
  unreadMessages?: number;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      try {
        window.localStorage.setItem(COLLAPSED_KEY, prev ? '0' : '1');
      } catch {}
      return !prev;
    });
  }, []);

  // Close the mobile drawer on Escape. Sidebar link clicks close it
  // via onNavigate; no pathname effect needed.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <div className="flex h-screen h-[100dvh] overflow-hidden bg-[var(--bg)]">
      {/* Desktop sidebar — full width or collapsed icon rail. */}
      <div className="hidden shrink-0 lg:block">
        <Sidebar
          siteName={siteName}
          logoUrl={logoUrl}
          nickname={nickname}
          unreadMessages={unreadMessages}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapsed}
        />
      </div>

      {/* Mobile drawer. */}
      <div
        aria-hidden={!mobileOpen}
        onClick={() => setMobileOpen(false)}
        className={cn(
          'fixed inset-0 z-40 bg-black/60 transition-opacity lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 transition-transform duration-200 ease-out lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <Sidebar
          siteName={siteName}
          logoUrl={logoUrl}
          nickname={nickname}
          unreadMessages={unreadMessages}
          onNavigate={() => setMobileOpen(false)}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar
          email={email}
          env={env}
          nickname={nickname}
          displayName={displayName}
          fullName={fullName}
          avatarUrl={avatarUrl}
          onMenuClick={() => setMobileOpen(true)}
        />
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-8 sm:py-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
