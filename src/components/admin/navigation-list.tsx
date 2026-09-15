'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

interface NavigationListProps {
  ids: string[];
  children: React.ReactNode[];
  onReorder: (ids: string[]) => Promise<void>;
}

/**
 * Drag-and-drop ordering for navigation items. Native HTML5 DnD (no new
 * dependencies) + up/down buttons for keyboard and touch users. Every
 * reorder persists via `onReorder` and refreshes server state.
 */
export function NavigationList({ ids, children, onReorder }: NavigationListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  // Adjust to added/removed items during render (sanctioned pattern —
  // keeps client order in sync after create/delete + refresh).
  const [order, setOrder] = useState(ids);
  const idSet = new Set(ids);
  if (order.length !== ids.length || order.some((id) => !idSet.has(id))) {
    setOrder(ids);
  }

  const byId = new Map(ids.map((id, i) => [id, children[i]]));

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
    persist(next);
  };

  const onDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const next = order.filter((id) => id !== dragId);
    next.splice(next.indexOf(targetId), 0, dragId);
    setDragId(null);
    setOverId(null);
    persist(next);
  };

  return (
    <div className="mt-6 space-y-3" aria-busy={isPending}>
      {order.map((id, i) => (
        <div
          key={id}
          draggable
          onDragStart={(e) => {
            setDragId(id);
            e.dataTransfer.effectAllowed = 'move';
          }}
          onDragEnd={() => {
            setDragId(null);
            setOverId(null);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (overId !== id) setOverId(id);
          }}
          onDrop={(e) => {
            e.preventDefault();
            onDrop(id);
          }}
          className={`rounded-[10px] border bg-bg-card p-4 transition-colors ${
            overId === id && dragId && dragId !== id ? 'border-green' : 'border-border'
          } ${dragId === id ? 'opacity-50' : ''}`}
        >
          <div className="mb-2 flex items-center gap-1">
            <span
              aria-hidden="true"
              title="Drag to reorder"
              className="cursor-grab touch-none px-1 font-mono text-xs text-text-faint active:cursor-grabbing"
            >
              ⠿
            </span>
            <span className="font-mono text-[11px] text-text-faint">{i + 1}</span>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(id, -1)}
                disabled={i === 0 || isPending}
                aria-label="Move up"
                className="rounded-md px-2 py-1 font-mono text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(id, 1)}
                disabled={i === order.length - 1 || isPending}
                aria-label="Move down"
                className="rounded-md px-2 py-1 font-mono text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text disabled:opacity-30"
              >
                ↓
              </button>
            </div>
          </div>
          {byId.get(id)}
        </div>
      ))}
    </div>
  );
}
