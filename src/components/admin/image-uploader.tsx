'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { uploadImageAction, type UploadState } from '@/lib/storage/actions';
import type { Bucket } from '@/lib/storage/types';
import { ALLOWED_MIME, validateFile } from '@/lib/storage/validation';
import { cn } from '@/lib/utils/cn';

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
  const isPdfBucket = bucket === 'documents';
  const [preview, setPreview] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const dragCount = useRef(0);
  const notifiedPath = useRef<string | null>(null);
  const previewUrl = useRef<string | null>(null);

  const boundAction = uploadImageAction.bind(null, bucket, pathPrefix);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  const uploadedUrl = state.publicUrl ?? null;
  const displayUrl = uploadedUrl ?? preview ?? currentUrl ?? null;
  const displayIsPdf = displayUrl?.endsWith('.pdf') ?? isPdfBucket;
  const hasImage = Boolean(uploadedUrl ?? currentUrl);

  function clearLocalPreview() {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = null;
    setPreview(null);
    setPreviewName(null);
  }

  // Revoke object URLs on unmount.
  useEffect(() => {
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

  // Notify parent exactly once per successful upload.
  useEffect(() => {
    if (state.path && state.path !== notifiedPath.current) {
      notifiedPath.current = state.path;
      clearLocalPreview();
      onUploaded?.({ path: state.path, publicUrl: state.publicUrl });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.path, state.publicUrl]);

  // Allow re-selecting the same file after a completed upload.
  useEffect(() => {
    if (state.path && inputRef.current) inputRef.current.value = '';
  }, [state.path]);

  function handleFile(file: File | null) {
    setClientError(null);
    if (!file) return;
    const err = validateFile(bucket, file);
    if (err) {
      setClientError(err);
      clearLocalPreview();
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (!isPdfBucket && file.type.startsWith('image/')) {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = URL.createObjectURL(file);
      setPreview(previewUrl.current);
    } else {
      clearLocalPreview();
    }
    setPreviewName(file.name);
    // Auto-upload: the file input already holds the file.
    requestAnimationFrame(() => formRef.current?.requestSubmit());
  }

  function openPicker() {
    setClientError(null);
    inputRef.current?.click();
  }

  return (
    <div className="rounded-[10px] border border-border bg-bg-card p-4">
      <div className="text-xs text-text-faint">
        Bucket: {bucket} · prefix: {pathPrefix}
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={
          hasImage
            ? 'Change image — click to browse or drag and drop a file'
            : 'Upload image — click to browse or drag and drop a file'
        }
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          dragCount.current += 1;
          setIsDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          e.preventDefault();
          dragCount.current = Math.max(0, dragCount.current - 1);
          if (dragCount.current === 0) setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragCount.current = 0;
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0] ?? null;
          if (!file) return;
          try {
            if (inputRef.current) inputRef.current.files = e.dataTransfer.files;
          } catch {
            setClientError('Could not read the dropped file. Please use the file picker.');
            return;
          }
          handleFile(file);
        }}
        className={cn(
          'mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors',
          isDragging
            ? 'border-green bg-green/10'
            : 'border-border bg-bg-raised hover:border-text-faint',
        )}
      >
        {displayUrl && !displayIsPdf ? (
          <Image
            src={displayUrl}
            alt=""
            width={240}
            height={140}
            className="rounded-md border border-border object-cover"
            unoptimized
          />
        ) : displayUrl && displayIsPdf ? (
          <a
            href={displayUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full truncate text-xs text-green hover:underline"
          >
            {currentPath ?? previewName ?? displayUrl}
          </a>
        ) : null}
        <p className="text-[13px] text-text-muted">
          {isDragging
            ? 'Drop to upload'
            : isPdfBucket
              ? 'Drag & drop a PDF here, or click to browse'
              : 'Drag & drop an image here, or click to browse'}
        </p>
        {previewName && !uploadedUrl && (
          <p className="max-w-full truncate font-mono text-[11px] text-text-faint">{previewName}</p>
        )}
      </div>

      <form ref={formRef} action={formAction} className="mt-3">
        <input
          ref={inputRef}
          type="file"
          name="file"
          accept={ALLOWED_MIME[bucket].join(',')}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          required
        />
        {(clientError || state.error) && (
          <p
            role="alert"
            className="rounded border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-400"
          >
            {clientError ?? state.error}
          </p>
        )}
        {state.path && <p className="mt-2 font-mono text-xs text-green">Stored: {state.path}</p>}
        <Button
          type="button"
          size="sm"
          variant="subtle"
          disabled={isPending}
          onClick={openPicker}
          className="mt-2"
        >
          {isPending ? 'Uploading…' : hasImage ? 'Change image' : 'Upload image'}
        </Button>
        <p className="mt-2 text-xs text-text-faint">
          Validated client + server (MIME + max MB per bucket). Stores storage_path, not binary, in
          DB.
        </p>
      </form>

      {currentPath && <p className="mt-2 font-mono text-xs text-text-faint">path: {currentPath}</p>}
    </div>
  );
}
