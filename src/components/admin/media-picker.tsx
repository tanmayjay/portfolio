'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { listMediaFilesAction, uploadImageAction } from '@/lib/storage/actions';
import type { Bucket } from '@/lib/storage/types';
import { ALLOWED_MIME, MAX_BYTES } from '@/lib/storage/validation';
import { cn } from '@/lib/utils/cn';

const MEDIA_BUCKETS: Bucket[] = [
  'avatars',
  'project-images',
  'blog-images',
  'company-logos',
  'documents',
];

type MediaFile = {
  bucket: Bucket;
  key: string;
  name: string;
  size: number | null;
  createdAt: string | null;
  mime: string | null;
  publicUrl: string | null;
};

const BUCKET_LABEL: Record<Bucket, string> = {
  avatars: 'Avatars',
  'project-images': 'Projects',
  'blog-images': 'Blog',
  'company-logos': 'Logos',
  documents: 'Documents',
};

function formatBytes(n: number | null): string {
  if (n == null) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export type MediaPick = { bucket: Bucket; key: string; path: string; publicUrl: string | null };

export function MediaPicker({
  open,
  onOpenChange,
  bucket,
  pathPrefix,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bucket: Bucket;
  pathPrefix: string;
  onSelect: (pick: MediaPick) => void;
}) {
  const [active, setActive] = useState<Bucket>(bucket);
  const [files, setFiles] = useState<Partial<Record<Bucket, MediaFile[]>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<MediaFile | null>(null);
  const [search, setSearch] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadTab, setUploadTab] = useState<'browse' | 'upload'>('browse');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  // Sync active to prop when opening
  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => setActive(bucket));
  }, [open, bucket]);

  // Fetch on open / bucket switch
  useEffect(() => {
    if (!open) return;
    if (files[active]) return;
    let cancelled = false;
    queueMicrotask(() => {
      setLoading(true);
      setError(null);
    });
    listMediaFilesAction(active)
      .then((res) => {
        if (cancelled) return;
        queueMicrotask(() => {
          if (res.error) setError(res.error);
          setFiles((prev) => ({ ...prev, [active]: res.files }));
          setLoading(false);
        });
      })
      .catch((e) => {
        if (cancelled) return;
        queueMicrotask(() => {
          setError(e instanceof Error ? e.message : 'Failed to load.');
          setLoading(false);
        });
      });
    return () => {
      cancelled = true;
    };
  }, [open, active, files]);

  // Close on Esc
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onOpenChange(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  // Lock scroll
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const list = files[active] ?? [];
  const filtered = search.trim()
    ? list.filter(
        (f) =>
          f.key.toLowerCase().includes(search.trim().toLowerCase()) ||
          f.name.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : list;

  const isImage = (f: MediaFile) => {
    if (f.mime) return f.mime.startsWith('image/');
    return /\.(jpe?g|png|webp|avif|svg)$/i.test(f.name);
  };

  async function handleUpload(file: File | null) {
    if (!file) return;
    setUploadError(null);
    const err = (() => {
      const allowed = ALLOWED_MIME[active];
      if (!allowed.includes(file.type))
        return `Invalid type ${file.type}. Allowed: ${allowed.join(', ')}`;
      if (file.size > MAX_BYTES[active])
        return `Too large ${(file.size / 1024 / 1024).toFixed(1)} MB. Max ${(MAX_BYTES[active] / 1024 / 1024).toFixed(0)} MB.`;
      return null;
    })();
    if (err) {
      setUploadError(err);
      return;
    }
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.set('file', file);
      // Upload to the active bucket using the caller's prefix when buckets match, else a sensible default
      const prefix =
        active === bucket
          ? pathPrefix
          : active === 'avatars'
            ? 'profile'
            : active === 'blog-images'
              ? 'blog'
              : active === 'project-images'
                ? 'uploads'
                : active === 'company-logos'
                  ? 'logos'
                  : 'cv';
      const res = await uploadImageAction(
        active,
        prefix,
        { path: null, publicUrl: null, error: null },
        fd,
      );
      if (res.error || !res.path) {
        setUploadError(res.error ?? 'Upload failed.');
      } else {
        // Refresh list for this bucket and select the new item
        const refreshed = await listMediaFilesAction(active);
        setFiles((prev) => ({ ...prev, [active]: refreshed.files }));
        const created = refreshed.files.find((f) => `${active}/${f.key}` === res.path) ?? null;
        if (created) setSelected(created);
        else {
          // Fallback: construct a pick from upload result
          setSelected({
            bucket: active,
            key: res.path.replace(`${active}/`, ''),
            name: file.name,
            size: file.size,
            createdAt: new Date().toISOString(),
            mime: file.type,
            publicUrl: res.publicUrl,
          });
        }
        setUploadTab('browse');
      }
    } catch {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function handleSelect() {
    if (!selected) return;
    const pick: MediaPick = {
      bucket: selected.bucket,
      key: selected.key,
      path: `${selected.bucket}/${selected.key}`,
      publicUrl: selected.publicUrl,
    };
    onSelect(pick);
    onOpenChange(false);
    setSelected(null);
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === overlayRef.current) onOpenChange(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Media library"
    >
      <div className="flex max-h-[86vh] w-full max-w-[880px] flex-col overflow-hidden rounded-xl border border-border bg-bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className="font-display text-[15px] text-text">Media library</h2>
            <p className="text-xs text-text-faint">
              Pick an existing file or upload a new one. Default bucket matches this field.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-md border border-border bg-bg-raised px-2.5 py-1 text-xs text-text-muted hover:text-text"
            aria-label="Close"
          >
            Close
          </button>
        </div>

        <div className="flex gap-2 border-b border-border px-3 py-2">
          {MEDIA_BUCKETS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                setActive(b);
                setSelected(null);
                setSearch('');
              }}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs',
                active === b
                  ? 'border-green bg-green/15 text-green'
                  : 'border-border text-text-muted hover:text-text hover:border-text-faint',
              )}
            >
              {BUCKET_LABEL[b]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setUploadTab('browse')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs',
                uploadTab === 'browse'
                  ? 'bg-bg-raised text-text'
                  : 'text-text-faint hover:text-text',
              )}
            >
              Browse
            </button>
            <button
              type="button"
              onClick={() => setUploadTab('upload')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs',
                uploadTab === 'upload'
                  ? 'bg-bg-raised text-text'
                  : 'text-text-faint hover:text-text',
              )}
            >
              Upload new
            </button>
          </div>
          {uploadTab === 'browse' && (
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by filename…"
              className="ml-auto w-44 rounded-md border border-border bg-bg-raised px-2 py-1 text-xs text-text placeholder:text-text-faint focus:border-green focus:outline-none"
            />
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {uploadTab === 'upload' ? (
            <div>
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <p className="text-sm text-text-muted">
                  Upload to {BUCKET_LABEL[active]} — max{' '}
                  {(MAX_BYTES[active] / 1024 / 1024).toFixed(0)} MB
                </p>
                <p className="mt-1 font-mono text-[11px] text-text-faint">
                  Allowed: {ALLOWED_MIME[active].join(', ')}
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept={ALLOWED_MIME[active].join(',')}
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0] ?? null)}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="subtle"
                  disabled={isUploading}
                  onClick={() => fileRef.current?.click()}
                  className="mt-4"
                >
                  {isUploading ? 'Uploading…' : 'Choose file'}
                </Button>
                {uploadError && (
                  <p
                    role="alert"
                    className="mx-auto mt-3 max-w-md rounded border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-400"
                  >
                    {uploadError}
                  </p>
                )}
              </div>
            </div>
          ) : loading ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[140px] animate-pulse rounded-lg border border-border bg-bg-raised"
                />
              ))}
            </div>
          ) : error ? (
            <p
              role="alert"
              className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400"
            >
              {error}
            </p>
          ) : filtered.length === 0 ? (
            <div className="rounded-lg border border-border bg-bg-raised p-8 text-center text-sm text-text-faint">
              No files in {BUCKET_LABEL[active]} yet — switch to Upload new.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {filtered.map((f) => {
                const activePick = selected?.bucket === f.bucket && selected?.key === f.key;
                const copySource = f.publicUrl ?? `${f.bucket}/${f.key}`;
                return (
                  <button
                    key={`${f.bucket}/${f.key}`}
                    type="button"
                    onClick={() => setSelected(f)}
                    onDoubleClick={() => {
                      setSelected(f);
                      const pick: MediaPick = {
                        bucket: f.bucket,
                        key: f.key,
                        path: `${f.bucket}/${f.key}`,
                        publicUrl: f.publicUrl,
                      };
                      onSelect(pick);
                      onOpenChange(false);
                    }}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-lg border bg-bg-raised text-left transition-colors',
                      activePick
                        ? 'border-green ring-1 ring-green/30'
                        : 'border-border hover:border-text-faint',
                    )}
                  >
                    {isImage(f) && f.publicUrl ? (
                      <Image
                        src={f.publicUrl}
                        alt=""
                        width={240}
                        height={160}
                        className="h-[120px] w-full object-cover"
                        unoptimized
                      />
                    ) : isImage(f) && !f.publicUrl ? (
                      <div className="flex h-[120px] w-full items-center justify-center bg-bg-card font-mono text-[11px] text-text-faint">
                        private image
                      </div>
                    ) : (
                      <div className="flex h-[120px] w-full items-center justify-center bg-bg-card font-mono text-xs text-text-faint">
                        {f.name}
                      </div>
                    )}
                    <div className="p-2">
                      <div className="truncate font-mono text-[11px] text-text" title={f.key}>
                        {f.name}
                      </div>
                      <div
                        className="truncate font-mono text-[10px] text-text-faint"
                        title={copySource}
                      >
                        {copySource}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-text-faint">
                        {formatBytes(f.size)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-bg-raised/30 px-4 py-3">
          <div className="min-w-0 truncate font-mono text-[11px] text-text-faint">
            {selected
              ? `Selected: ${selected.bucket}/${selected.key}`
              : 'No selection — pick a file or upload new.'}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="subtle" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" size="sm" disabled={!selected} onClick={handleSelect}>
              Select
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
