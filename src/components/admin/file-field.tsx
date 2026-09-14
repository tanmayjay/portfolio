'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import type { Bucket } from '@/lib/storage/types';
import { MediaPicker } from '@/components/admin/media-picker';

/**
 * Direct file picker for admin forms backed by private buckets (e.g. the CV
 * PDF in `documents`). Uploads via the upload action (no nested <form>) and
 * writes the storage path (`<bucket>/<key>`) into a hidden input under
 * `name`, so parent Server Actions keep working unchanged.
 */
export function FileField({
  bucket,
  pathPrefix,
  name,
  label,
  defaultPath,
  hint,
}: {
  bucket: Bucket;
  pathPrefix: string;
  name: string;
  label: string;
  defaultPath?: string | null;
  hint?: string;
}) {
  const [storedPath, setStoredPath] = useState<string | null>(defaultPath ?? null);
  const [error] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div>
      <span className="mb-1 block text-xs text-text-faint">{label}</span>
      <input type="hidden" name={name} value={storedPath ?? ''} readOnly />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="subtle" onClick={() => setPickerOpen(true)}>
          {storedPath ? 'Choose file' : 'Choose file'}
        </Button>
        <MediaPicker
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          bucket={bucket}
          pathPrefix={pathPrefix}
          onSelect={(pick) => setStoredPath(pick.path)}
        />
        {storedPath ? (
          <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-green">
            Stored: {storedPath}
          </span>
        ) : (
          <span className="text-xs text-text-faint">No file uploaded.</span>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-2 rounded border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-400"
        >
          {error}
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-text-faint">{hint}</p>}
    </div>
  );
}
