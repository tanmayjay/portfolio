'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

function scrollToHash(hash: string, behavior: ScrollBehavior = 'smooth') {
  const id = hash.replace(/^#/, '');
  if (!id) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior, block: 'start' });
  return true;
}

/**
 * App Router does not reliably scroll to a hash on full-page load or
 * hard refresh (native scroll happens before React hydrates, then the
 * client router resets it). This handles initial hash, hash changes,
 * and pathname changes that carry a hash.
 */
export function HashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';

    // Retry a few frames — content is static but hydration + layout shift
    // can move the target out from under the first scroll.
    let raf1 = 0;
    let raf2 = 0;
    let tries = 0;

    function tryScroll() {
      if (scrollToHash(hash, behavior)) return;
      if (tries++ < 8) raf1 = requestAnimationFrame(tryScroll);
    }

    // Give layout a tick before the first attempt so fonts/borders settle.
    const t = window.setTimeout(tryScroll, 60);
    // Also re-try on the next frame if the first missed (e.g. slow paint).
    raf2 = requestAnimationFrame(tryScroll);

    function onHashChange() {
      scrollToHash(window.location.hash, behavior);
    }
    window.addEventListener('hashchange', onHashChange);

    return () => {
      window.clearTimeout(t);
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [pathname]);

  return null;
}
