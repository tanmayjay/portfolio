'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { buildTableHref } from '@/lib/admin/table';
import { StatusBadge } from '@/components/ui/badge';
import { AdminTableCard } from '@/components/admin/table-card';
import { Button } from '@/components/ui/button';

import { markMessageOpenedAction, updateMessageStatusAction } from './actions';

export type InboxMessage = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: string;
  created_at: string;
};

type Status = 'new' | 'read' | 'replied' | 'archived';

/** Explicit next steps per status — no silent cycling. */
function nextSteps(status: string): { label: string; to: Status }[] {
  switch (status) {
    case 'new':
      return [{ label: 'Mark read', to: 'read' }];
    case 'read':
      return [
        { label: 'Mark replied', to: 'replied' },
        { label: 'Back to unread', to: 'new' },
      ];
    case 'replied':
      return [
        { label: 'Archive', to: 'archived' },
        { label: 'Back to unread', to: 'new' },
      ];
    case 'archived':
      return [{ label: 'Back to unread', to: 'new' }];
    default:
      return [{ label: 'Back to unread', to: 'new' }];
  }
}

export function MessagesInbox({
  messages,
  tableId,
  basePath,
  sort,
  dir,
  current,
}: {
  messages: InboxMessage[];
  tableId: string;
  basePath: string;
  sort: string;
  dir: 'asc' | 'desc';
  current: Record<string, string>;
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const selected = messages.find((m) => m.id === selectedId) ?? null;

  const openMessage = useCallback(
    (m: InboxMessage) => {
      setSelectedId(m.id);
      if (m.status === 'new') {
        // Previewing counts as reading — but only new → read, never further.
        startTransition(async () => {
          await markMessageOpenedAction(m.id);
          router.refresh();
        });
      }
    },
    [router],
  );

  const closeMessage = useCallback(() => setSelectedId(null), []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMessage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, closeMessage]);

  const changeStatus = useCallback(
    (id: string, to: Status) => {
      startTransition(async () => {
        await updateMessageStatusAction(id, to);
        router.refresh();
      });
    },
    [router],
  );

  if (messages.length === 0) {
    return (
      <div className="mt-4 rounded-[10px] border border-border bg-bg-card px-4 py-8 text-center text-sm text-text-faint">
        No messages.
      </div>
    );
  }

  const sortLink = (label: string, column: string) => {
    const active = sort === column;
    const nextDir = active && dir === 'asc' ? 'desc' : 'asc';
    return (
      <Link
        href={buildTableHref(basePath, current, { page: 1, sort: column, dir: nextDir })}
        onClick={(e) => e.stopPropagation()}
        className={`inline-flex items-center gap-1 transition-colors hover:text-text ${active ? 'text-text' : ''}`}
        title={`Sort by ${label}`}
      >
        {label}
        <span aria-hidden="true" className="text-[9px]">
          {active ? (dir === 'asc' ? '▲' : '▼') : '↕'}
        </span>
      </Link>
    );
  };

  return (
    <>
      <AdminTableCard>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="w-8 px-4 py-2">
                <input
                  type="checkbox"
                  data-bulk-select-all={tableId}
                  aria-label="Select all messages"
                  className="h-3.5 w-3.5 accent-green"
                />
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                {sortLink('From', 'name')}
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Message
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                {sortLink('Status', 'status')}
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                {sortLink('Date', 'created_at')}
              </th>
            </tr>
          </thead>
          <tbody>
            {messages.map((m) => (
              <tr
                key={m.id}
                onClick={() => openMessage(m)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') openMessage(m);
                }}
                tabIndex={0}
                className={`cursor-pointer border-b border-border align-top transition-colors last:border-0 hover:bg-bg-raised/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green ${
                  m.status === 'new' ? 'bg-green/[0.04]' : ''
                }`}
                title="Open preview"
              >
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    data-bulk-table={tableId}
                    value={m.id}
                    aria-label={`Select message from ${m.name}`}
                    className="h-3.5 w-3.5 accent-green"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-text">
                    {m.status === 'new' && (
                      <span
                        aria-label="Unread"
                        className="h-2 w-2 shrink-0 rounded-full bg-green"
                      />
                    )}
                    {m.name}
                  </div>
                  <div className="font-mono text-xs text-text-faint">{m.email}</div>
                  {m.subject && <div className="mt-1 text-xs text-text-muted">{m.subject}</div>}
                </td>
                <td className="max-w-[360px] truncate px-4 py-3 text-sm leading-6 text-text-muted">
                  {m.message.split('\n')[0]}
                </td>
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <StatusBadge status={m.status} />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {nextSteps(m.status).map((s) => (
                      <Button
                        key={s.to}
                        type="button"
                        variant="subtle"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        disabled={isPending}
                        onClick={() => changeStatus(m.id, s.to)}
                      >
                        {s.label}
                      </Button>
                    ))}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-text-faint">
                  {new Date(m.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTableCard>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={closeMessage}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Message from ${selected.name}`}
            className="max-h-[85vh] w-full max-w-[560px] overflow-y-auto rounded-xl border border-border bg-bg-card p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="min-w-0">
                <div className="text-[15px] font-medium text-text">{selected.name}</div>
                <div className="mt-0.5 font-mono text-xs text-text-faint">{selected.email}</div>
                {selected.subject && (
                  <div className="mt-1 text-[13px] text-text-muted">{selected.subject}</div>
                )}
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <StatusBadge status={selected.status} />
                <button
                  type="button"
                  onClick={closeMessage}
                  aria-label="Close preview"
                  className="rounded-md border border-border px-2 py-1 text-xs text-text-faint transition-colors hover:border-text-faint hover:text-text"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="mt-4 whitespace-pre-wrap text-sm leading-6 text-text-dim">
              {selected.message}
            </div>
            <div className="mt-2 font-mono text-[11px] text-text-faint">
              {new Date(selected.created_at).toLocaleString()}
            </div>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject ?? 'your message'}`)}`}
                className="inline-flex items-center justify-center rounded-full bg-green px-4 py-[9px] text-[13px] font-semibold leading-none !text-[#0d1a12] transition-colors hover:bg-[#35b567]"
              >
                Reply via email
              </a>
              {nextSteps(selected.status).map((s) => (
                <Button
                  key={s.to}
                  type="button"
                  variant="subtle"
                  size="sm"
                  disabled={isPending}
                  onClick={() => changeStatus(selected.id, s.to)}
                >
                  {s.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
