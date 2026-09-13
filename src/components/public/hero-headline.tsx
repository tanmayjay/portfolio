'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils/cn';

/**
 * Rotating hero headline.
 * Mirrors prd/design_concept.html:747-764 — fade/swap every 4800ms.
 * Respects prefers-reduced-motion (static first line).
 */
export function HeroHeadline({ lines, className }: { lines: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const swapTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (lines.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const interval = setInterval(() => {
      setSwapping(true);
      swapTimeout.current = setTimeout(() => {
        setIndex((i) => (i + 1) % lines.length);
        setSwapping(false);
      }, 500);
    }, 4800);

    return () => {
      clearInterval(interval);
      if (swapTimeout.current) clearTimeout(swapTimeout.current);
    };
  }, [lines.length]);

  return <h1 className={cn('hero-quote', swapping && 'swap', className)}>{lines[index] ?? ''}</h1>;
}
