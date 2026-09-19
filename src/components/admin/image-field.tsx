'use client';

import { useState } from 'react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Bucket } from '@/lib/storage/types';
import { MediaPicker, type MediaPick } from '@/components/admin/media-picker';
import { cn } from '@/lib/utils/cn';

/**
 * Drop-in image picker for admin forms. Uploads directly to Supabase
 * Storage (no nested <form> — the upload action is called programmatically)
 * and writes the resulting public URL into a hidden input under `name`,
 * so parent Server Actions keep working unchanged. A URL field remains as
 * fallback for externally hosted images.
 *
 * Pass `storagePathName` + `defaultStoragePath` when the table also tracks
 * a storage path column (e.g. site cover) for orphan cleanup.
 */
export function ImageField({
  bucket,
  pathPrefix,
  name,
  label,
  defaultUrl,
  storagePathName,
  defaultStoragePath,
  hint,
  allowRelative,
}: {
  bucket: Bucket;
  pathPrefix: string;
  name: string;
  label: string;
  defaultUrl?: string | null;
  storagePathName?: string;
  defaultStoragePath?: string | null;
  hint?: string;
  /** Allow site paths like `/logo.svg` in the manual URL field (input skips browser URL validation). */
  allowRelative?: boolean;
}) {
  const initialUrl = (defaultUrl ?? '').trim();
  const [urlText, setUrlText] = useState(initialUrl);
  const [uploadedPath, setUploadedPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const effectiveUrl = urlText.trim() || null;
  // Keep the stored path only while a URL is set and untouched (fresh upload
  // or pristine default). A manually edited or cleared URL no longer maps to
  // the stored object.
  const urlTouched = urlText.trim() !== initialUrl;
  const effectivePath = effectiveUrl
    ? (uploadedPath ?? (!urlTouched ? (defaultStoragePath ?? null) : null))
    : null;

  function onUrlChange(v: string) {
    setError(null);
    setUrlText(v);
    if (uploadedPath) setUploadedPath(null);
  }

  function handlePick(pick: MediaPick) {
    setError(null);
    setUploadedPath(pick.path);
    // Public buckets have a working URL; private (documents) falls back to path display
    setUrlText(pick.publicUrl ?? pick.path);
  }

  const inputId = `${name}-url`;

  return (
    <div>
      <span className="mb-1 block text-xs text-text-faint">{label}</span>
      {/* Carries the final value to the parent form. */}
      <input type="hidden" name={name} value={effectiveUrl ?? ''} readOnly />
      {storagePathName && (
        <input type="hidden" name={storagePathName} value={effectivePath ?? ''} readOnly />
      )}

      <div className="flex flex-wrap items-start gap-3">
        {effectiveUrl ? (
          <Image
            src={effectiveUrl}
            alt=""
            width={160}
            height={100}
            className="h-[100px] w-[160px] rounded-md border border-border object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-[100px] w-[160px] items-center justify-center rounded-md border border-dashed border-border text-[11px] text-text-faint">
            No image
          </div>
        )}
        <div className="min-w-0 flex-1 basis-52">
          <Input
            id={inputId}
            type={allowRelative ? 'text' : 'url'}
            value={urlText}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder={allowRelative ? '/logo.svg or upload below' : 'https://… or upload below'}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="subtle" onClick={() => setPickerOpen(true)}>
              {effectiveUrl ? 'Choose image' : 'Choose image'}
            </Button>
            {(uploadedPath || effectiveUrl) && (
              <span className="font-mono text-[11px] text-green">
                Stored: {uploadedPath ?? effectiveUrl}
              </span>
            )}
          </div>
          <MediaPicker
            open={pickerOpen}
            onOpenChange={setPickerOpen}
            bucket={bucket}
            pathPrefix={pathPrefix}
            onSelect={handlePick}
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className={cn(
            'mt-2 rounded border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-400',
          )}
        >
          {error}
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-text-faint">{hint}</p>}
    </div>
  );
}
