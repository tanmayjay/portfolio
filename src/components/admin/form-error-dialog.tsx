'use client';

import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { humanizeField, type FieldIssue } from '@/lib/validation/form-error';

// Modal replacement for the old barely-noticeable inline save errors.
// Opens automatically whenever a new error arrives, names the offending
// inputs via fieldLabels (humanized field name as fallback), and closes
// on backdrop click, Escape, or the button.
export function FormErrorDialog({
  error,
  issues,
  fieldLabels,
}: {
  error: string | null;
  issues?: FieldIssue[];
  fieldLabels?: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);

  // Reopen on every new error result. Deferred so it runs after commit
  // (react-hooks/set-state-in-effect); `issues` is a fresh array per
  // submission, so resubmitting the same message still reopens.
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setOpen(true), 0);
    return () => clearTimeout(t);
  }, [error, issues]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open || !error) return null;
  const labelFor = (field: string) => fieldLabels?.[field] ?? (field ? humanizeField(field) : '');
  const fieldIssues = (issues ?? []).filter((i) => i.field);
  const generalIssues = (issues ?? []).filter((i) => !i.field);
  // The summary is the first issue's message — skip it when a field row
  // already says the same thing.
  const showSummary = !fieldIssues.some((i) => i.message === error);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={() => setOpen(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="form-error-title"
        aria-describedby={showSummary ? 'form-error-desc' : undefined}
        className="w-full max-w-md rounded-[10px] border border-red-500/40 bg-bg-card p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="form-error-title" className="font-display text-[16px] text-red-400">
          Something went wrong!
        </h2>
        {showSummary && (
          <p id="form-error-desc" className="mt-2 text-[13px] leading-6 text-text-muted">
            {error}
          </p>
        )}
        {(fieldIssues.length > 0 || generalIssues.length > 0) && (
          <ul className="mt-3 space-y-1.5 border-t border-border pt-3 text-[13px] leading-6">
            {fieldIssues.map((issue) => (
              <li key={issue.field} className="flex gap-2">
                <span className="shrink-0 font-medium text-text">{labelFor(issue.field)}</span>
                <span className="text-text-muted">{issue.message}</span>
              </li>
            ))}
            {generalIssues.map((issue, i) => (
              <li key={`general-${i}`} className="text-text-muted">
                {issue.message}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex justify-end">
          <Button autoFocus variant="primary" size="sm" onClick={() => setOpen(false)}>
            Fix it
          </Button>
        </div>
      </div>
    </div>
  );
}
