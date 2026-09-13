'use client';

import { useActionState, useState } from 'react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { uploadImageAction, type UploadState } from '@/lib/storage/actions';
import type { Bucket } from '@/lib/storage/types';
import { validateFile } from '@/lib/storage/validation';

const initialState: UploadState = { path: null, publicUrl: null, error: null };

export function ImageUploader({
  bucket,
  pathPrefix,
  currentUrl,
  currentPath,
  onUploaded,
}: {
  bucket: Bucket;
  pathPrefix: string;
  currentUrl?: string | null;
  currentPath?: string | null;
  onUploaded?: (result: { path: string; publicUrl: string | null }) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const boundAction = uploadImageAction.bind(null, bucket, pathPrefix);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  // Surface server result to parent (for storing storage_path in DB forms)
  if (state.path && state.publicUrl !== undefined && onUploaded) {
    // Defer to avoid setState-in-render; use microtask
    queueMicrotask(() => onUploaded({ path: state.path!, publicUrl: state.publicUrl }));
  }

  function onFileChange(file: File | null) {
    setClientError(null);
    if (!file) {
      setPreview(null);
      return;
    }
    const err = validateFile(bucket, file);
    if (err) {
      setClientError(err);
      setPreview(null);
      return;
    }
    if (file.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  }

  return (
    <div className="rounded-[10px] border border-border bg-bg-card p-4">
      <div className="text-xs text-text-faint">Bucket: {bucket} · prefix: {pathPrefix}</div>

      {currentUrl && !preview && (
        <div className="mt-3">
          <div className="text-xs text-text-faint">Current</div>
          {currentUrl.endsWith('.pdf') ? (
            <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-green hover:underline">
              {currentPath ?? currentUrl}
            </a>
          ) : (
            <Image src={currentUrl} alt="" width={240} height={140} className="mt-1 rounded-md border border-border object-cover" unoptimized />
          )}
        </div>
      )}

      {preview && (
        <div className="mt-3">
          <div className="text-xs text-text-faint">Preview</div>
          <Image src={preview} alt="preview" width={240} height={140} className="mt-1 rounded-md border border-border object-cover" unoptimized />
        </div>
      )}

      <form action={formAction} className="mt-3 flex flex-col gap-2">
        <Input
          type="file"
          name="file"
          accept={bucket === 'documents' ? 'application/pdf' : 'image/jpeg,image/png,image/webp,image/avif,image/svg+xml'}
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
          required
        />
        {(clientError || state.error) && (
          <p role="alert" className="rounded border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-400">
            {clientError ?? state.error}
          </p>
        )}
        {state.path && (
          <p className="font-mono text-xs text-green">Stored: {state.path}</p>
        )}
        <Button type="submit" size="sm" variant="subtle" disabled={isPending || !!clientError}>
          {isPending ? 'Uploading…' : 'Upload'}
        </Button>
        <p className="text-xs text-text-faint">Validated client + server (MIME + max MB per bucket). Stores storage_path, not binary, in DB.</p>
      </form>

      {currentPath && (
        <p className="mt-2 font-mono text-xs text-text-faint">path: {currentPath}</p>
      )}
    </div>
  );
}
