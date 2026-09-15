'use client';

import {
  Children,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

/**
 * True masonry by distributing children across columns: every card
 * hugs its content with exact `gap` spacing and no leftover row
 * space. Unlike CSS `columns`, this keeps normal block layout so
 * absolutely-positioned children (e.g. SkillPill tooltips) are not
 * clipped by column fragmentation. Column count follows the
 * Tailwind default breakpoints (sm 640px, lg 1024px). Without JS
 * it degrades to a single column.
 */
export function MasonryGrid({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const [cols, setCols] = useState(1);

  useLayoutEffect(() => {
    const mqSm = window.matchMedia('(min-width: 640px)');
    const mqLg = window.matchMedia('(min-width: 1024px)');
    const update = () => setCols(mqLg.matches ? 3 : mqSm.matches ? 2 : 1);
    update();
    mqSm.addEventListener('change', update);
    mqLg.addEventListener('change', update);
    return () => {
      mqSm.removeEventListener('change', update);
      mqLg.removeEventListener('change', update);
    };
  }, []);

  const items = Children.toArray(children);
  const columns: ReactNode[][] = Array.from({ length: cols }, () => []);
  items.forEach((child, i) => {
    columns[i % cols].push(child);
  });

  return (
    <div
      className={className}
      style={{ display: 'grid', gap: '1rem', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, ...style }}
    >
      {columns.map((col, i) => (
        <div key={i} className="flex min-w-0 flex-col gap-4 [&>*:last-child]:flex-1">
          {col}
        </div>
      ))}
    </div>
  );
}
