'use client';

import { useEffect } from 'react';

export function SecurityModal({
  email,
  onClose,
  children,
}: {
  email: string;
  onClose: () => void;
  children: React.ReactNode;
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
        aria-label="Security — change password"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[12px] border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-[16px] text-text">Security</h2>
            <p className="mt-1 text-[12.5px] leading-5 text-text-muted">
              Change your admin password or send a reset link to{' '}
              <span className="font-mono text-text-faint">{email}</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close security settings"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
          >
            ✕
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
