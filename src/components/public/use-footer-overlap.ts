'use client';

import { useEffect, useState } from 'react';

// Visible height (px) of #site-footer. Floating buttons add this as
// bottom margin so they glide above the footer instead of covering
// it — no extra footer padding needed. Driven by
// IntersectionObserver (not a one-shot measurement) so late layout
// shifts on first load self-correct instead of sticking.
export function useFooterOverlap() {
  const [overlap, setOverlap] = useState(0);

  useEffect(() => {
    const el = document.getElementById('site-footer');
    if (!el || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        const next = Math.round(entry.intersectionRect.height);
        setOverlap((v) => (v === next ? v : next));
      },
      { threshold: Array.from({ length: 101 }, (_, i) => i / 100) },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return overlap;
}
