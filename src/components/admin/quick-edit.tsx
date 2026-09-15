'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

export type QuickSave = (
  id: string,
  field: string,
  value: string,
) => Promise<{ error: string | null }>;

/** Click-to-edit inline text cell (name/title/slug). Enter saves, Esc cancels. */
export function QuickEditText({
  id,
  field,
  value,
  save,
  className = '',
  mono = false,
}: {
  id: string;
  field: string;
  value: string;
  save: QuickSave;
  className?: string;
  mono?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);

  // Pick up server values after sort/page navigation or external edits.
  const [lastValue, setLastValue] = useState(value);
  if (lastValue !== value) {
    setLastValue(value);
    setDraft(value);
  }

  const commit = () => {
    const next = draft.trim();
    if (next === value) {
      setEditing(false);
      return;
    }
    startTransition(async () => {
      const { error: saveError } = await save(id, field, next);
      if (saveError) {
        setError(saveError);
        return;
      }
      setError(null);
      setEditing(false);
      router.refresh();
    });
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setDraft(value);
          setError(null);
          setEditing(true);
        }}
        title={`Edit ${field}`}
        className={`group/qe text-left ${mono ? 'font-mono text-xs text-text-faint' : ''} ${className}`}
      >
        <span className="rounded px-1 -mx-1 transition-colors group-hover/qe:bg-bg-raised">
          {value || <span className="text-text-faint">—</span>}
        </span>{' '}
        <span className="text-[11px] text-text-faint opacity-0 transition-opacity group-hover/qe:opacity-100">
          Edit
        </span>
      </button>
    );
  }

  return (
    <span>
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') setEditing(false);
        }}
        onBlur={commit}
        disabled={isPending}
        aria-label={`Edit ${field}`}
        className="w-full min-w-[120px] rounded-md border border-green/50 bg-bg-raised px-2 py-1 text-[13px] text-text outline-none disabled:opacity-50"
      />
      {error && <span className="mt-1 block text-xs text-[#e0a458]">{error}</span>}
    </span>
  );
}

/** Click-to-edit status cell — saves immediately on change. */
export function QuickEditSelect({
  id,
  field,
  value,
  options,
  save,
}: {
  id: string;
  field: string;
  value: string;
  options: { value: string; label: string }[];
  save: QuickSave;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lastValue, setLastValue] = useState(value);
  const [current, setCurrent] = useState(value);
  if (lastValue !== value) {
    setLastValue(value);
    setCurrent(value);
  }

  const label = options.find((o) => o.value === current)?.label ?? current;

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setError(null);
          setEditing(true);
        }}
        title={`Change ${field}`}
        className="group/qe text-left"
      >
        <span className="rounded px-1 -mx-1 transition-colors group-hover/qe:bg-bg-raised">
          {label}
        </span>{' '}
        <span className="text-[11px] text-text-faint opacity-0 transition-opacity group-hover/qe:opacity-100">
          Edit
        </span>
        {error && <span className="mt-1 block text-xs text-[#e0a458]">{error}</span>}
      </button>
    );
  }

  return (
    <select
      autoFocus
      value={current}
      disabled={isPending}
      aria-label={`Change ${field}`}
      onChange={(e) => {
        const next = e.target.value;
        if (next === current) {
          setEditing(false);
          return;
        }
        const prev = current;
        setCurrent(next);
        setEditing(false);
        startTransition(async () => {
          const { error: saveError } = await save(id, field, next);
          if (saveError) {
            setCurrent(prev);
            setError(saveError);
            return;
          }
          setError(null);
          router.refresh();
        });
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setEditing(false);
      }}
      onBlur={() => setEditing(false)}
      className="rounded-md border border-green/50 bg-bg-raised px-2 py-1 text-xs text-text outline-none disabled:opacity-50"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** One-click yes/no toggle for boolean fields (visible/featured). */
export function QuickToggle({
  id,
  field,
  checked,
  save,
  ariaLabel,
}: {
  id: string;
  field: string;
  checked: boolean;
  save: QuickSave;
  ariaLabel: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [lastChecked, setLastChecked] = useState(checked);
  const [current, setCurrent] = useState(checked);
  if (lastChecked !== checked) {
    setLastChecked(checked);
    setCurrent(checked);
  }

  return (
    <span>
      <button
        type="button"
        onClick={() => {
          const next = !current;
          const prev = current;
          setCurrent(next);
          startTransition(async () => {
            const { error: saveError } = await save(id, field, String(next));
            if (saveError) {
              setCurrent(prev);
              setError(saveError);
              return;
            }
            setError(null);
            router.refresh();
          });
        }}
        disabled={isPending}
        aria-label={ariaLabel}
        title={ariaLabel}
        className="group/qe text-left text-xs disabled:opacity-50"
      >
        {current ? (
          <span className="text-green">yes</span>
        ) : (
          <span className="text-text-faint">no</span>
        )}{' '}
        <span className="text-[11px] text-text-faint opacity-0 transition-opacity group-hover/qe:opacity-100">
          Edit
        </span>
      </button>
      {error && <span className="mt-1 block text-xs text-[#e0a458]">{error}</span>}
    </span>
  );
}
