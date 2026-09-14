'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { uploadImageAction } from '@/lib/storage/actions';
import type { Bucket } from '@/lib/storage/types';
import { ALLOWED_MIME, validateFile } from '@/lib/storage/validation';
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
}: {
  bucket: Bucket;
  pathPrefix: string;
  name: string;
  label: string;
  defaultUrl?: string | null;
  storagePathName?: string;
  defaultStoragePath?: string | null;
  hint?: string;
}) {
  const initialUrl = (defaultUrl ?? '').trim();
  const [urlText, setUrlText] = useState(initialUrl);
  const [uploadedPath, setUploadedPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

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

  async function handleFile(file: File | null) {
    setError(null);
    if (!file) return;
    const validationError = validateFile(bucket, file);
    if (validationError) {
      setError(validationError);
      if (fileRef.current) fileRef.current.value = '';
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.set('file', file);
      const result = await uploadImageAction(
        bucket,
        pathPrefix,
        {
          path: null,
          publicUrl: null,
          error: null,
        },
        formData,
      );
      if (result.error || !result.publicUrl) {
        setError(result.error ?? 'Upload failed.');
      } else {
        setUploadedPath(result.path);
        setUrlText(result.publicUrl);
      }
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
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
            type="url"
            value={urlText}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="https://… or upload below"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept={ALLOWED_MIME[bucket].join(',')}
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
            <Button
              type="button"
              size="sm"
              variant="subtle"
              disabled={isUploading}
              onClick={() => fileRef.current?.click()}
            >
              {isUploading ? 'Uploading…' : effectiveUrl ? 'Upload new' : 'Upload image'}
            </Button>
            {uploadedPath && (
              <span className="font-mono text-[11px] text-green">Stored: {uploadedPath}</span>
            )}
          </div>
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
