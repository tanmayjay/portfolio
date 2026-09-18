'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';

/**
 * Delete button with a confirmation modal. Server failures render inside
 * the modal instead of crashing to an error page. Pass `blockedReason`
 * to turn it into an informational dialog with no destructive action.
 * Pass `confirmMessage` to replace the default "This cannot be undone."
 * copy with a contextual warning (e.g. attached skills, moved links) —
 * the Delete action stays available.
 */
export function DeleteButton({
  onDelete,
  itemName,
  blockedReason,
  confirmMessage,
}: {
  onDelete: () => Promise<void>;
  itemName: string;
  blockedReason?: string | null;
  confirmMessage?: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const blocked = !!blockedReason;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function handleConfirm() {
    setPending(true);
    setError(null);
    try {
      await onDelete();
      setOpen(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed.');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="danger"
        size="sm"
        className="h-6 px-2 text-xs"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        Delete
      </Button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            role={blocked ? 'alert' : 'alertdialog'}
            aria-modal="true"
            aria-label={blocked ? `Cannot delete ${itemName}` : `Delete ${itemName}?`}
            className="w-full max-w-sm rounded-[10px] border border-border bg-bg-card p-6 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-[16px] text-text">
              {blocked ? `Cannot delete ${itemName}` : `Delete ${itemName}?`}
            </h2>
            <p className="mt-2 text-[13px] text-text-muted">
              {blocked ? blockedReason : (confirmMessage ?? 'This cannot be undone.')}
            </p>
            {error && (
              <p
                role="alert"
                className="mt-3 rounded-md border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-[13px] text-[#e0a458]"
              >
                {error}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)} disabled={pending}>
                {blocked ? 'OK' : 'Cancel'}
              </Button>
              {!blocked && (
                <Button variant="danger" size="sm" onClick={handleConfirm} disabled={pending}>
                  {pending ? 'Deleting…' : 'Delete'}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
