'use client';

import { useEffect, useId, useState } from 'react';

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
   * matching op is chosen. Its fields submit with the form; the server
   * action reads them when that op runs.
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

export function BulkToolbar({ tableId, action, options, extra }: BulkToolbarProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [op, setOp] = useState(options[0]?.value ?? '');
  const selectId = useId();

  useEffect(() => {
    const boxes = rowCheckboxes(tableId);
    const all = selectAllBox(tableId);

    const sync = () => {
      const current = rowCheckboxes(tableId);
      const checked = current.filter((b) => b.checked).map((b) => b.value);
      setSelected(checked);
      if (all) {
        all.checked = current.length > 0 && checked.length === current.length;
      }
    };
    const toggleAll = () => {
      if (!all) return;
      rowCheckboxes(tableId).forEach((b) => {
        b.checked = all.checked;
      });
      sync();
    };

    boxes.forEach((b) => b.addEventListener('change', sync));
    all?.addEventListener('change', toggleAll);
    return () => {
      boxes.forEach((b) => b.removeEventListener('change', sync));
      all?.removeEventListener('change', toggleAll);
    };
  }, [tableId]);

  return (
    <form
      action={action}
      className="mt-4 flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        if (selected.length === 0) {
          e.preventDefault();
          return;
        }
        if (
          op === 'delete' &&
          !window.confirm(`Delete ${selected.length} selected item(s)? This cannot be undone.`)
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="ids" value={JSON.stringify(selected)} />
      <label htmlFor={selectId} className="font-mono text-xs text-text-faint" aria-live="polite">
        {selected.length === 0 ? 'Select rows to bulk edit' : `${selected.length} selected`}
      </label>
      <select
        id={selectId}
        name="op"
        value={op}
        onChange={(e) => setOp(e.target.value)}
        disabled={selected.length === 0}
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
        disabled={selected.length === 0}
        className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-text transition-colors hover:border-text-faint disabled:pointer-events-none disabled:opacity-40"
      >
        Apply
      </button>
    </form>
  );
}
