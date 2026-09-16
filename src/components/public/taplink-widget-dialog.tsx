'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Floating Taplink button + non-modal popover. Reimplements what the Taplink
// embed script does (button → anchored iframe of the taplink.cc page) without
// loading any third-party JavaScript or CSS. The popover has no backdrop and
// never locks scroll, so the rest of the site stays fully usable while open.
// The iframe is sandboxed and its `src` is only set on first open.
export function TaplinkWidgetDialog({ embedUrl }: { embedUrl: string }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  function handleToggle() {
    if (open) {
      close();
      return;
    }
    setLoaded(true);
    setOpen(true);
  }

  // Escape closes; focus moves into the popover on open and back to the
  // trigger on close. No scroll lock, no backdrop — non-modal by design.
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    popoverRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      trigger?.focus({ preventScroll: true });
    };
  }, [open, close]);

  // Taplink's page posts { type: 'close' } when it wants the popover closed.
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
        onClick={handleToggle}
        aria-label={open ? 'Close site links' : 'Open site links'}
        aria-expanded={open}
        title={open ? 'Close links' : 'Links'}
        className="fixed bottom-[88px] right-6 z-50 inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-green text-[#0d1a12] shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
      >
        {open ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="h-6 w-6"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            className="h-6 w-6"
            aria-hidden
          >
            <path d="M6.5 8h11M6.5 12h11M6.5 16h11" />
          </svg>
        )}
      </button>

      {open && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label="Site links"
          tabIndex={-1}
          className="fixed bottom-[160px] right-6 z-50 flex max-h-[70dvh] w-[min(375px,calc(100vw-3rem))] flex-col overflow-hidden rounded-2xl border border-border bg-[var(--bg)] shadow-2xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="font-mono text-[12px] tracking-wide text-green">$ ./links</span>
            <button
              type="button"
              onClick={close}
              aria-label="Close site links"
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
              title="Site links"
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-popups"
              className="h-[560px] max-h-[60dvh] w-full border-0"
            />
          )}
        </div>
      )}
    </>
  );
}
