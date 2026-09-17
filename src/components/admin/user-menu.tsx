'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { signOutAction } from '@/app/admin/actions';
import { SettingsPasswordSection } from '@/app/admin/(app)/settings/password-section';

import { SecurityModal } from './security-modal';

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[15px] w-[15px] shrink-0"
      aria-hidden
    >
      <path d="M12 2l8 3v6c0 5-3.5 9.3-8 11-4.5-1.7-8-6-8-11V5l8-3zM9.5 12l2 2 3.5-4" />
    </svg>
  );
}

function SignOutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[15px] w-[15px] shrink-0"
      aria-hidden
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}

export function UserMenu({
  email,
  displayName,
  fullName,
  avatarUrl,
}: {
  email: string;
  displayName?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const name = displayName?.trim() || fullName?.trim() || email;
  const initial = (name.trim().charAt(0) || 'A').toUpperCase();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border bg-bg-raised transition-colors hover:border-text-faint"
      >
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="font-display text-[14px] text-text">{initial}</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className="absolute right-0 z-50 mt-2 w-[248px] overflow-hidden rounded-xl border border-border bg-bg-card shadow-2xl"
        >
          <div className="border-b border-border px-4 py-3">
            <div className="truncate text-[13.5px] font-medium text-text">{name}</div>
            <div className="mt-0.5 truncate font-mono text-[11.5px] text-text-faint">{email}</div>
          </div>
          <div className="p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                setSecurityOpen(true);
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] text-text-muted transition-colors hover:bg-bg-raised hover:text-text"
            >
              <ShieldIcon />
              Security
            </button>
            <form action={signOutAction}>
              <button
                type="submit"
                role="menuitem"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] text-text-muted transition-colors hover:bg-bg-raised hover:text-text"
              >
                <SignOutIcon />
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}

      {securityOpen && (
        <SecurityModal email={email} onClose={() => setSecurityOpen(false)}>
          <SettingsPasswordSection />
        </SecurityModal>
      )}
    </div>
  );
}
