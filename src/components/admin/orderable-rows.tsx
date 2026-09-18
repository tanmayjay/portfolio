'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

/**
 * Drag-and-drop ordering for admin table bodies. Pointer-based dragging
 * (native HTML5 DnD is unreliable on table rows across browsers) with
 * live re-slotting while dragging — the persisted order is saved on
 * release. Up/down buttons cover keyboard and touch users.
 *
 * The server page renders one `<td>` fragment per row and passes them as
 * `children` aligned with `visibleIds` (React elements cross the
 * server/client boundary; callbacks cannot). `allIds` carries the global
 * order so reordering stays correct across pagination. Every reorder
 * persists via `onReorder` (a bound server action) and refreshes.
 */
export function OrderableRows({
  visibleIds,
  allIds,
  labels,
  onReorder,
  children,
}: {
  visibleIds: string[];
  allIds: string[];
  labels: Record<string, string>;
  onReorder: (ids: string[]) => Promise<void>;
  children: React.ReactNode[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dragId, setDragId] = useState<string | null>(null);
  // Live order during a drag (re-slotted on every move, persisted on
  // release) + the pre-drag order for cancel/unchanged detection.
  const liveOrderRef = useRef<string[]>(allIds);
  const startOrderRef = useRef<string[] | null>(null);
  const lastTargetRef = useRef<string | null>(null);

  useEffect(() => {
    liveOrderRef.current = allIds;
  }, [allIds]);

  useEffect(() => {
    if (!dragId) return;
    const prev = document.body.style.cursor;
    document.body.style.cursor = 'grabbing';
    return () => {
      document.body.style.cursor = prev;
    };
  }, [dragId]);

  // Adjust to added/removed items during render (sanctioned pattern —
  // keeps client order in sync after create/delete + refresh).
  const [order, setOrder] = useState(allIds);
  const idSet = new Set(allIds);
  if (order.length !== allIds.length || order.some((id) => !idSet.has(id))) {
    setOrder(allIds);
  }

  const visible = new Set(visibleIds);
  const byId = new Map(visibleIds.map((id, i) => [id, children[i]]));
  // Visible rows in global order — this is what the user rearranges.
  const visibleOrdered = order.filter((id) => visible.has(id));

  const persist = (next: string[]) => {
    setOrder(next);
    startTransition(async () => {
      await onReorder(next);
      router.refresh();
    });
  };

  const move = (id: string, delta: -1 | 1) => {
    const idx = order.indexOf(id);
    const to = idx + delta;
    if (idx < 0 || to < 0 || to >= order.length) return;
    const next = [...order];
    const [item] = next.splice(idx, 1);
    next.splice(to, 0, item);
    liveOrderRef.current = next;
    persist(next);
  };

  const onGripPointerDown = (e: React.PointerEvent, id: string) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    startOrderRef.current = liveOrderRef.current;
    lastTargetRef.current = null;
    setDragId(id);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onGripPointerMove = (e: React.PointerEvent) => {
    if (!dragId) return;
    const row = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('tr[data-row-id]');
    const target = row?.getAttribute('data-row-id') ?? null;
    if (!target || target === dragId || target === lastTargetRef.current) return;
    lastTargetRef.current = target;
    const next = liveOrderRef.current.filter((id) => id !== dragId);
    const idx = next.indexOf(target);
    if (idx === -1) return;
    next.splice(idx, 0, dragId);
    liveOrderRef.current = next;
    setOrder(next);
  };

  const endPointerDrag = (commit: boolean) => {
    const started = startOrderRef.current;
    const live = liveOrderRef.current;
    startOrderRef.current = null;
    lastTargetRef.current = null;
    setDragId(null);
    if (!commit && started) {
      liveOrderRef.current = started;
      setOrder(started);
      return;
    }
    if (commit && started && live.join() !== started.join()) {
      persist(live);
    }
  };

  return (
    <tbody aria-busy={isPending}>
      {visibleOrdered.map((id) => (
        <tr
          key={id}
          data-row-id={id}
          className={`border-b border-border last:border-0 ${dragId ? 'select-none' : ''} ${
            dragId === id ? 'bg-green/[0.06] opacity-70' : ''
          }`}
        >
          <td className="w-10 px-2 py-3">
            <span className="flex items-center gap-0.5">
              <span
                aria-hidden="true"
                title="Drag to reorder"
                onPointerDown={(e) => onGripPointerDown(e, id)}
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
                  onClick={() => move(id, -1)}
                  disabled={isPending}
                  aria-label={`Move ${labels[id] ?? id} up`}
                  title={`Move ${labels[id] ?? id} up`}
                  className="rounded px-1 font-mono text-[10px] leading-tight text-text-faint transition-colors hover:bg-bg-raised hover:text-text disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(id, 1)}
                  disabled={isPending}
                  aria-label={`Move ${labels[id] ?? id} down`}
                  title={`Move ${labels[id] ?? id} down`}
                  className="rounded px-1 font-mono text-[10px] leading-tight text-text-faint transition-colors hover:bg-bg-raised hover:text-text disabled:opacity-30"
                >
                  ↓
                </button>
              </span>
            </span>
          </td>
          {byId.get(id)}
        </tr>
      ))}
    </tbody>
  );
}
