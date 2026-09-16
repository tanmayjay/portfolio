'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Floating Taplink button + dialog. Reimplements what the Taplink embed
// script does (button → modal iframe of the taplink.cc page) without loading
// any third-party JavaScript or CSS. The iframe is sandboxed and its `src`
// is only set on first open.
export function TaplinkWidgetDialog({ embedUrl }: { embedUrl: string }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  function handleOpen() {
    setLoaded(true);
    setOpen(true);
  }

  // Escape closes; focus moves into the dialog on open and back to the
  // trigger on close. Body scroll locks while the dialog is open.
  useEffect(() => {
    if (!open) {
      triggerRef.current?.focus({ preventScroll: true });
      return;
    }
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  // Taplink's page posts { type: 'close' } when it wants the dialog closed.
  // Only honor messages actually originating from taplink.cc.
  useEffect(() => {
    if (!open) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== 'https://taplink.cc') return;
      const type = (e.data as { type?: unknown } | null)?.type;
      if (type === 'close') close();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [open, close]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        aria-label="Open links"
        aria-haspopup="dialog"
        title="Links"
        className="fixed bottom-6 right-6 z-50 inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-green text-[#0d1a12] shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden
        >
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-4 sm:items-center"
          onClick={close}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Links"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85dvh] w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border border-border bg-[var(--bg)] shadow-2xl focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-text-faint">
                Links
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Close links dialog"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border text-text-muted transition-colors hover:border-text-faint hover:text-text"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  strokeLinecap="round"
                  className="h-4 w-4"
                  aria-hidden
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            {loaded && (
              <iframe
                src={embedUrl}
                title="Links"
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-popups"
                className="h-[70dvh] w-full border-0"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
