'use client';

import { useEffect, useState } from 'react';

import { useFooterOverlap } from './use-footer-overlap';

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const overlap = useFooterOverlap();
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  // Ride above the footer instead of covering it.
  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 420);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function goTop() {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  const shown = visible;

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label="Back to top"
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      className={`group fixed bottom-6 right-6 z-40 flex cursor-pointer items-center gap-2 rounded-full border border-border/60 bg-[var(--bg-base, #121214)]/70 px-3.5 py-2 font-mono text-xs tracking-wide text-text-muted shadow-lg backdrop-blur-md transition-all duration-300 hover:border-green/40 hover:text-text hover:shadow-green/10 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green print:hidden ${shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
      style={{
        boxShadow: shown ? '0 8px 24px rgba(0,0,0,0.35)' : undefined,
        marginBottom: overlap,
      }}
    >
      {/* prompt */}
      <span className="text-text-faint group-hover:text-green transition-colors" aria-hidden>
        $
      </span>
      <span className="hidden sm:inline">top</span>
      <span className="hidden sm:inline text-text-faint group-hover:text-green transition-colors">
        --back
      </span>
      {/* arrow */}
      <span
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-green on-green text-[11px] leading-none transition-transform ${reduced ? '' : 'group-hover:-translate-y-0.5'}`}
        aria-hidden
      >
        ↑
      </span>
      {/* cursor — always visible in inactive, green on hover like $ */}
      <span
        className="hidden sm:inline-block h-3 w-px bg-text-faint group-hover:bg-green transition-colors"
        aria-hidden
      />
    </button>
  );
}
