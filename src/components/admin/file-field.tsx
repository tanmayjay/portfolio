'use client';

import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { uploadImageAction } from '@/lib/storage/actions';
import type { Bucket } from '@/lib/storage/types';
import { ALLOWED_MIME, validateFile } from '@/lib/storage/validation';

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
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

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
        { path: null, publicUrl: null, error: null },
        formData,
      );
      if (result.error || !result.path) {
        setError(result.error ?? 'Upload failed.');
      } else {
        setStoredPath(result.path);
      }
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div>
      <span className="mb-1 block text-xs text-text-faint">{label}</span>
      <input type="hidden" name={name} value={storedPath ?? ''} readOnly />
      <div className="flex flex-wrap items-center gap-2">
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
          {isUploading ? 'Uploading…' : storedPath ? 'Upload new' : 'Upload file'}
        </Button>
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
