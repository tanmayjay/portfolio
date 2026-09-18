'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';

export interface BulkOption {
  value: string;
  label: string;
}

interface BulkToolbarProps {
  tableId: string;
  action: (formData: FormData) => void | Promise<void>;
  options: BulkOption[];
  /**
   * Extra input (e.g. a target-category select) rendered only while the
   * matching op is chosen. The toolbar reads its fields from the live DOM
   * when that op runs.
   */
  extra?: { op: string; content: React.ReactNode };
}

function rowCheckboxes(tableId: string): HTMLInputElement[] {
  return Array.from(
    document.querySelectorAll<HTMLInputElement>(`input[data-bulk-table="${tableId}"]`),
  );
}

function selectAllBox(tableId: string): HTMLInputElement | null {
  return document.querySelector<HTMLInputElement>(`input[data-bulk-select-all="${tableId}"]`);
}

function checkedIds(tableId: string): string[] {
  return rowCheckboxes(tableId)
    .filter((b) => b.checked)
    .map((b) => b.value);
}

export function BulkToolbar({ tableId, action, options, extra }: BulkToolbarProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [op, setOp] = useState(options[0]?.value ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectId = useId();
  const formRef = useRef<HTMLFormElement>(null);

  // Recompute selection from the live DOM. Rows remount on every
  // router.refresh() (e.g. after an inline quick edit), so listeners bound
  // to checkbox nodes go stale — a delegated document listener plus a
  // subtree observer keeps state honest no matter what re-renders.
  useEffect(() => {
    const sync = () => {
      const current = rowCheckboxes(tableId);
      const checked = current.filter((b) => b.checked).map((b) => b.value);
      setSelected(checked);
      const all = selectAllBox(tableId);
      if (all) {
        all.checked = current.length > 0 && checked.length === current.length;
      }
    };
    const onChange = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t?.matches?.(`input[data-bulk-table="${tableId}"]`)) {
        sync();
      } else if (t?.matches?.(`input[data-bulk-select-all="${tableId}"]`)) {
        const all = selectAllBox(tableId);
        if (all) {
          rowCheckboxes(tableId).forEach((b) => {
            b.checked = all.checked;
          });
        }
        sync();
      }
    };
    document.addEventListener('change', onChange);
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { childList: true, subtree: true });
    sync();
    return () => {
      document.removeEventListener('change', onChange);
      observer.disconnect();
    };
  }, [tableId]);

  useEffect(() => {
    if (!confirmDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmDelete(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmDelete]);

  const resetToolbar = () => {
    setSelected([]);
    setOp(options[0]?.value ?? '');
    rowCheckboxes(tableId).forEach((b) => {
      b.checked = false;
    });
    const all = selectAllBox(tableId);
    if (all) all.checked = false;
  };

  const run = async (runOp: string) => {
    // Source of truth is the live DOM at submit time — never a possibly
    // stale state snapshot.
    const ids = checkedIds(tableId);
    if (ids.length === 0) return;
    const formData = new FormData();
    formData.set('ids', JSON.stringify(ids));
    formData.set('op', runOp);
    if (extra && runOp === extra.op) {
      const select = formRef.current?.querySelector<HTMLSelectElement>('select[name="category"]');
      const category = select?.value.trim() ?? '';
      if (!category) {
        setError('Choose a category first.');
        return;
      }
      formData.set('category', category);
    }
    setPending(true);
    setError(null);
    try {
      await action(formData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Bulk action failed.');
      setPending(false);
      return;
    }
    setPending(false);
    resetToolbar();
    router.refresh();
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkedIds(tableId).length === 0 || pending) return;
    if (op === 'delete') {
      setError(null);
      setConfirmDelete(true);
      return;
    }
    void run(op);
  };

  return (
    <>
      <form ref={formRef} onSubmit={onSubmit} className="mt-4 flex flex-wrap items-center gap-2">
        <label htmlFor={selectId} className="font-mono text-xs text-text-faint" aria-live="polite">
          {selected.length === 0 ? 'Select rows to bulk edit' : `${selected.length} selected`}
        </label>
        <select
          id={selectId}
          name="op"
          value={op}
          onChange={(e) => {
            setOp(e.target.value);
            setError(null);
          }}
          disabled={selected.length === 0 || pending}
          className="rounded-md border border-border bg-bg-raised px-2 py-1.5 text-xs text-text disabled:opacity-40"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {extra && op === extra.op && extra.content}
        <button
          type="submit"
          disabled={selected.length === 0 || pending}
          className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-text transition-colors hover:border-text-faint disabled:pointer-events-none disabled:opacity-40"
        >
          {pending ? 'Applying…' : 'Apply'}
        </button>
        {error && (
          <p
            role="alert"
            className="rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-1.5 text-xs text-[#e0a458]"
          >
            {error}
          </p>
        )}
      </form>
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={`Delete ${selected.length} selected item(s)?`}
            className="w-full max-w-sm rounded-[10px] border border-border bg-bg-card p-6 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-[16px] text-text">
              Delete {selected.length} selected item(s)?
            </h2>
            <p className="mt-2 text-[13px] text-text-muted">This cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={pending}
                onClick={() => {
                  setConfirmDelete(false);
                  void run('delete');
                }}
              >
                {pending ? 'Deleting…' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
