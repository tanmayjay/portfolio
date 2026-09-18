'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import { DeleteButton } from '@/components/admin/delete-button';
import { QuickEditText } from '@/components/admin/quick-edit';
import { UNCATEGORIZED_SLUG } from '@/lib/data/skill-categories';

import {
  deleteSkillCategoryAction,
  quickUpdateSkillCategoryAction,
  reorderSkillCategoriesAction,
} from './actions';

export interface CategoryRowItem {
  slug: string;
  label: string;
  display_order: number;
}

/**
 * Category table body with drag-and-drop ordering. Pointer-based dragging
 * (no new dependencies — native HTML5 DnD is unreliable on table rows
 * across browsers) + up/down buttons for keyboard users. Mirrors
 * NavigationList: `allSlugs` carries the global order so reordering stays
 * correct across pagination; the persisted display_order drives the
 * frontend toolbox cards.
 */
export function CategoryRows({
  items,
  counts,
  allSlugs,
  tableId,
}: {
  items: CategoryRowItem[];
  counts: Record<string, number>;
  allSlugs: string[];
  tableId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dragSlug, setDragSlug] = useState<string | null>(null);
  // Live order during a drag (re-slotted on every move, persisted on
  // release) + the pre-drag order for cancel/unchanged detection.
  const liveOrderRef = useRef<string[]>(allSlugs);
  const startOrderRef = useRef<string[] | null>(null);
  const lastTargetRef = useRef<string | null>(null);

  useEffect(() => {
    liveOrderRef.current = allSlugs;
  }, [allSlugs]);

  useEffect(() => {
    if (!dragSlug) return;
    const prev = document.body.style.cursor;
    document.body.style.cursor = 'grabbing';
    return () => {
      document.body.style.cursor = prev;
    };
  }, [dragSlug]);

  // Adjust to added/removed items during render (sanctioned pattern —
  // keeps client order in sync after create/delete + refresh).
  const [order, setOrder] = useState(allSlugs);
  const idSet = new Set(allSlugs);
  if (order.length !== allSlugs.length || order.some((slug) => !idSet.has(slug))) {
    setOrder(allSlugs);
  }

  const visible = new Set(items.map((c) => c.slug));
  const bySlug = new Map(items.map((c) => [c.slug, c]));
  // Visible rows in global order — this is what the user rearranges.
  const visibleOrdered = order.filter((slug) => visible.has(slug));

  const persist = (next: string[]) => {
    setOrder(next);
    startTransition(async () => {
      await reorderSkillCategoriesAction(next);
      router.refresh();
    });
  };

  const move = (slug: string, delta: -1 | 1) => {
    const idx = order.indexOf(slug);
    const to = idx + delta;
    if (idx < 0 || to < 0 || to >= order.length) return;
    const next = [...order];
    const [item] = next.splice(idx, 1);
    next.splice(to, 0, item);
    persist(next);
  };

  const onGripPointerDown = (e: React.PointerEvent, slug: string) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    startOrderRef.current = liveOrderRef.current;
    lastTargetRef.current = null;
    setDragSlug(slug);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onGripPointerMove = (e: React.PointerEvent) => {
    if (!dragSlug) return;
    const row = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('tr[data-slug]');
    const target = row?.getAttribute('data-slug') ?? null;
    if (!target || target === dragSlug || target === lastTargetRef.current) return;
    lastTargetRef.current = target;
    const next = liveOrderRef.current.filter((slug) => slug !== dragSlug);
    const idx = next.indexOf(target);
    if (idx === -1) return;
    next.splice(idx, 0, dragSlug);
    liveOrderRef.current = next;
    setOrder(next);
  };

  const endPointerDrag = (commit: boolean) => {
    const started = startOrderRef.current;
    const live = liveOrderRef.current;
    startOrderRef.current = null;
    lastTargetRef.current = null;
    setDragSlug(null);
    if (!commit && started) {
      liveOrderRef.current = started;
      setOrder(started);
      return;
    }
    if (commit && started && live.join() !== started.join()) {
      persist(live);
    }
  };

  if (items.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={7} className="px-4 py-8 text-center text-sm text-text-faint">
            No categories yet.
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody aria-busy={isPending}>
      {visibleOrdered.map((slug) => {
        const c = bySlug.get(slug);
        if (!c) return null;
        const skillCount = counts[c.slug] ?? 0;
        const isDefault = c.slug === UNCATEGORIZED_SLUG;
        return (
          <tr
            key={c.slug}
            data-slug={c.slug}
            className={`border-b border-border last:border-0 ${dragSlug ? 'select-none' : ''} ${
              dragSlug === c.slug ? 'bg-green/[0.06] opacity-70' : ''
            }`}
          >
            <td className="w-10 px-2 py-3">
              <span className="flex items-center gap-0.5">
                <span
                  aria-hidden="true"
                  title="Drag to reorder"
                  onPointerDown={(e) => onGripPointerDown(e, c.slug)}
                  onPointerMove={onGripPointerMove}
                  onPointerUp={() => endPointerDrag(true)}
                  onPointerCancel={() => endPointerDrag(false)}
                  className="cursor-grab touch-none px-1 font-mono text-xs text-text-faint active:cursor-grabbing"
                >
                  ⠿
                </span>
                <span className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => move(c.slug, -1)}
                    disabled={isPending}
                    aria-label={`Move ${c.label} up`}
                    title={`Move ${c.label} up`}
                    className="rounded px-1 font-mono text-[10px] leading-tight text-text-faint transition-colors hover:bg-bg-raised hover:text-text disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(c.slug, 1)}
                    disabled={isPending}
                    aria-label={`Move ${c.label} down`}
                    title={`Move ${c.label} down`}
                    className="rounded px-1 font-mono text-[10px] leading-tight text-text-faint transition-colors hover:bg-bg-raised hover:text-text disabled:opacity-30"
                  >
                    ↓
                  </button>
                </span>
              </span>
            </td>
            <td className="px-4 py-3">
              <input
                type="checkbox"
                data-bulk-table={tableId}
                value={c.slug}
                aria-label={`Select ${c.label}`}
                className="h-3.5 w-3.5 accent-green"
              />
            </td>
            <td className="px-4 py-3 text-sm text-text">
              <QuickEditText
                id={c.slug}
                field="label"
                value={c.label}
                save={quickUpdateSkillCategoryAction}
              />
            </td>
            <td className="px-4 py-3 font-mono text-xs text-text-faint">
              <QuickEditText
                id={c.slug}
                field="slug"
                value={c.slug}
                save={quickUpdateSkillCategoryAction}
                mono
              />
            </td>
            <td className="px-4 py-3 font-mono text-xs text-text-faint">
              <QuickEditText
                id={c.slug}
                field="display_order"
                value={String(c.display_order)}
                save={quickUpdateSkillCategoryAction}
                mono
              />
            </td>
            <td className="px-4 py-3 font-mono text-xs text-text-faint">{skillCount}</td>
            <td className="px-4 py-3 text-right">
              <DeleteButton
                onDelete={() => deleteSkillCategoryAction(c.slug)}
                itemName={c.label}
                blockedReason={
                  isDefault ? 'The default Uncategorized category cannot be deleted.' : null
                }
                confirmMessage={
                  !isDefault && skillCount > 0
                    ? `${skillCount} skill(s) in this category. Deleting will move them to Other (Uncategorized).`
                    : null
                }
              />
            </td>
          </tr>
        );
      })}
    </tbody>
  );
}
