'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  command: string;
  label?: string;
  accentVar?: string;
};

/**
 * Command-styled divider — classy, command-oriented.
 * The pill + hairlines are always visible (no hidden reveal).
 * When the separator drifts to the bottom ~15% of the viewport
 * (its section is about to leave the visible area) it gets a
 * subtle green highlight that fades when it leaves that band —
 * so scrolling up and down re-triggers it every time.
 */
export function SectionSeparator({ command, label, accentVar }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(([entry]) => setHighlight(entry.isIntersecting), {
      threshold: 0,
      // Only the bottom ~15% of the viewport counts.
      // Triggers when separator is near the bottom edge as its
      // section scrolls out of view, and clears when it leaves.
      rootMargin: '-85% 0px 0px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="separator"
      aria-hidden="true"
      style={accentVar ? ({ '--sep-accent': accentVar } as React.CSSProperties) : undefined}
      className="flex items-center gap-3 py-4"
    >
      <div
        className={`h-px flex-1 bg-gradient-to-r from-transparent via-border to-border transition-all duration-500 ${highlight ? 'opacity-80 via-green/40' : 'opacity-60'}`}
      />
      <span
        className={`flex items-center gap-2 rounded-full border bg-bg-raised/60 px-3 py-1 font-mono text-[11px] tracking-wide backdrop-blur transition-all duration-500 ${highlight ? 'border-green/30 bg-bg-raised/90 shadow-sm shadow-green/15 scale-[1.02]' : 'border-border/60 opacity-90'}`}
      >
        <span className={`transition-colors ${highlight ? 'text-green' : 'text-green/80'}`}>$</span>
        <span className="text-text-muted">{command}</span>
        {label && (
          <>
            <span className="text-border">·</span>
            <span
              className="text-[11px] tracking-widest transition-colors duration-500"
              style={{
                color: highlight
                  ? 'var(--sep-accent, var(--green))'
                  : 'var(--sep-accent, var(--text-faint))',
              }}
            >
              {label}
            </span>
          </>
        )}
        <span
          className={`ml-1 inline-block h-3 w-px transition-colors duration-500 ${highlight ? 'bg-green' : 'bg-text-faint/40'}`}
        />
      </span>
      <div
        className={`h-px flex-1 bg-gradient-to-l from-transparent via-border to-border transition-all duration-500 ${highlight ? 'opacity-80 via-green/40' : 'opacity-60'}`}
      />
    </div>
  );
}
