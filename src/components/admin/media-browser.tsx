'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ImageUploader } from '@/components/admin/image-uploader';
import { deleteMediaFileAction, previewMediaFileAction } from '@/lib/storage/actions';
import type { Bucket } from '@/lib/storage/types';
import { MAX_BYTES } from '@/lib/storage/validation';
import type { MediaFile, MediaReference } from '@/lib/storage/media';
import { cn } from '@/lib/utils/cn';

const BUCKET_META: { bucket: Bucket; title: string; tab: string; prefix: string }[] = [
  { bucket: 'avatars', title: 'Avatars & site', tab: 'Avatars', prefix: 'profile' },
  {
    bucket: 'project-images',
    title: 'Projects, services & products',
    tab: 'Projects',
    prefix: 'uploads',
  },
  { bucket: 'blog-images', title: 'Blog', tab: 'Blog', prefix: 'blog' },
  { bucket: 'company-logos', title: 'Logos', tab: 'Logos', prefix: 'logos' },
  { bucket: 'documents', title: 'Documents (private)', tab: 'Documents', prefix: 'cv' },
];

function formatBytes(bytes: number | null): string {
  if (bytes == null) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

function isImage(file: MediaFile): boolean {
  if (file.mime) return file.mime.startsWith('image/');
  return /\.(jpe?g|png|webp|avif|svg)$/i.test(file.name);
}

function isPdf(file: MediaFile): boolean {
  if (file.mime) return file.mime === 'application/pdf';
  return /\.pdf$/i.test(file.name);
}

function MediaRow({
  file,
  onDeleted,
}: {
  file: MediaFile;
  onDeleted: (bucket: Bucket, key: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [references, setReferences] = useState<MediaReference[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!confirmOpen && !previewOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewOpen(false);
        if (!busy) {
          setConfirmOpen(false);
          setError(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmOpen, previewOpen, busy]);

  const copySource = file.publicUrl ?? `${file.bucket}/${file.key}`;

  async function handleCopy() {
    const ok = await copyText(copySource);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setError('Copy failed — select the URL manually.');
    }
  }

  async function openPreview() {
    setPreviewOpen(true);
    setPreviewUrl(null);
    setPreviewError(null);
    // Public buckets already carry the URL; private ones need a signed URL.
    if (file.publicUrl) {
      setPreviewUrl(file.publicUrl);
      return;
    }
    setPreviewLoading(true);
    const result = await previewMediaFileAction(file.bucket, file.key);
    setPreviewLoading(false);
    if (result.error || !result.url) {
      setPreviewError(result.error ?? 'Preview failed.');
      return;
    }
    setPreviewUrl(result.url);
  }

  async function handleDelete(force: boolean) {
    setBusy(true);
    setError(null);
    const result = await deleteMediaFileAction(file.bucket, file.key, force);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!result.deleted) {
      // Still referenced — stay in the modal and offer a force option.
      setReferences(result.references);
      return;
    }
    setConfirmOpen(false);
    setReferences(null);
    onDeleted(file.bucket, file.key);
  }

  function closeConfirm() {
    if (busy) return;
    setConfirmOpen(false);
    setReferences(null);
    setError(null);
  }

  return (
    <li className="min-w-0 rounded-lg border border-border bg-bg-raised p-3">
      <div className="flex items-start gap-3">
        {isImage(file) && file.publicUrl ? (
          <Image
            src={file.publicUrl}
            alt=""
            width={96}
            height={72}
            className="h-[72px] w-[96px] shrink-0 rounded border border-border object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-[72px] w-[96px] shrink-0 items-center justify-center rounded border border-border font-mono text-[10px] uppercase text-text-faint">
            {file.name.split('.').pop()?.slice(0, 4) ?? 'file'}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate font-mono text-[12px] text-text" title={file.key}>
            {file.key}
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-text-faint">
            {formatBytes(file.size)} · {formatDate(file.createdAt)}
            {file.publicUrl == null && <span> · private</span>}
          </div>
          <div className="mt-1 truncate font-mono text-[11px] text-green" title={copySource}>
            {copySource}
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="subtle" onClick={openPreview}>
          Preview
        </Button>
        <Button type="button" size="sm" variant="subtle" onClick={handleCopy}>
          {copied ? 'Copied ✓' : file.publicUrl ? 'Copy URL' : 'Copy path'}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="danger"
          onClick={() => {
            setError(null);
            setReferences(null);
            setConfirmOpen(true);
          }}
        >
          Delete
        </Button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 rounded border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-400"
        >
          {error}
        </p>
      )}

      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${file.name}`}
            className="max-h-[90dvh] w-full max-w-[640px] overflow-y-auto rounded-[10px] border border-border bg-bg-card p-6 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="truncate font-display text-[16px] text-text" title={file.name}>
                {file.name}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
                className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-lg leading-none text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
              >
                ×
              </button>
            </div>
            <div className="mt-4">
              {previewLoading ? (
                <div className="flex h-40 items-center justify-center rounded border border-border font-mono text-xs text-text-faint">
                  Loading preview…
                </div>
              ) : previewError || !previewUrl ? (
                <p
                  role="alert"
                  className="rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-[13px] text-red-400"
                >
                  {previewError ?? 'Preview unavailable.'}
                </p>
              ) : isImage(file) ? (
                // Plain <img>: dimensions are unknown and signed URLs aren't
                // in the Next remote config — admin-only preview, not LCP.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt={file.name}
                  className="max-h-[50vh] w-full rounded border border-border object-contain"
                />
              ) : isPdf(file) ? (
                <iframe
                  src={previewUrl}
                  title={file.name}
                  className="h-[50vh] w-full rounded border border-border bg-white"
                />
              ) : (
                <div className="flex items-center gap-3 rounded border border-border p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-bg-raised font-mono text-[10px] uppercase text-text-faint">
                    {file.name.split('.').pop()?.slice(0, 4) ?? 'file'}
                  </div>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 flex-1 truncate font-mono text-xs text-green hover:underline"
                  >
                    Open in new tab →
                  </a>
                </div>
              )}
            </div>
            <dl className="mt-4 space-y-1.5 font-mono text-[11px]">
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-text-faint">Path</dt>
                <dd
                  className="min-w-0 flex-1 truncate text-text"
                  title={`${file.bucket}/${file.key}`}
                >
                  {file.bucket}/{file.key}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-text-faint">Type</dt>
                <dd className="text-text">{file.mime ?? 'unknown'}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-text-faint">Size</dt>
                <dd className="text-text">{formatBytes(file.size)}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-text-faint">Uploaded</dt>
                <dd className="text-text">
                  {file.createdAt ? new Date(file.createdAt).toLocaleString() : '—'}
                  {file.publicUrl == null && <span className="text-text-faint"> · private</span>}
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="subtle"
                size="sm"
                onClick={async () => {
                  const ok = await copyText(previewUrl ?? copySource);
                  if (ok) {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }
                }}
                disabled={!previewUrl && !copySource}
              >
                {copied ? 'Copied ✓' : 'Copy URL'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setPreviewOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={closeConfirm}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={`Delete ${file.name}?`}
            className="w-full max-w-sm rounded-[10px] border border-border bg-bg-card p-6 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-[16px] text-text">Delete {file.name}?</h2>
            {references && references.length > 0 ? (
              <p
                role="alert"
                className="mt-2 rounded border border-[#e0a458]/40 bg-[#e0a458]/10 px-3 py-2 text-[13px] leading-5 text-[#e0a458]"
              >
                Still used in: {references.map((r) => `${r.location} “${r.label}”`).join(', ')}.
                Deleting will break {references.length === 1 ? 'that image' : 'those images'}.
              </p>
            ) : (
              <p className="mt-2 text-[13px] text-text-muted">This cannot be undone.</p>
            )}
            {error && (
              <p
                role="alert"
                className="mt-3 rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-[13px] text-red-400"
              >
                {error}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={closeConfirm} disabled={busy}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDelete(references !== null)}
                disabled={busy}
              >
                {busy ? 'Deleting…' : references ? 'Delete anyway' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

export function MediaBrowser({ initialFiles }: { initialFiles: Record<Bucket, MediaFile[]> }) {
  const router = useRouter();
  const [files, setFiles] = useState(initialFiles);
  const [active, setActive] = useState<Bucket>('avatars');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleDeleted(bucket: Bucket, key: string) {
    setFiles((prev) => ({ ...prev, [bucket]: prev[bucket].filter((f) => f.key !== key) }));
  }

  function selectTab(index: number) {
    const meta = BUCKET_META[index];
    if (!meta) return;
    setActive(meta.bucket);
    tabRefs.current[index]?.focus();
  }

  function onTabKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTab((index + 1) % BUCKET_META.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTab((index - 1 + BUCKET_META.length) % BUCKET_META.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectTab(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectTab(BUCKET_META.length - 1);
    }
  }

  const current = BUCKET_META.find((m) => m.bucket === active) ?? BUCKET_META[0];
  const list = files[current.bucket] ?? [];
  const maxMb = (MAX_BYTES[current.bucket] / 1024 / 1024).toFixed(0);

  return (
    <div className="mt-6">
      <div role="tablist" aria-label="Media categories" className="flex flex-wrap gap-2">
        {BUCKET_META.map(({ bucket, tab }, i) => {
          const selected = bucket === active;
          const count = files[bucket]?.length ?? 0;
          return (
            <button
              key={bucket}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`media-tab-${bucket}`}
              aria-selected={selected}
              aria-controls={`media-panel-${bucket}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(bucket)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
              className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
                selected
                  ? 'border-green bg-green !text-[#0d1a12]'
                  : 'border-border text-text-faint hover:border-text-faint hover:text-text'
              }`}
            >
              {tab}
              <span className={selected ? 'opacity-70' : 'text-text-faint'}> · {count}</span>
            </button>
          );
        })}
      </div>
      <section
        key={current.bucket}
        role="tabpanel"
        id={`media-panel-${current.bucket}`}
        aria-labelledby={`media-tab-${current.bucket}`}
        className="mt-4"
      >
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="font-display text-[15px] text-text">{current.title}</h2>
          <span className="font-mono text-[11px] text-text-faint">
            {current.bucket} · max {maxMb} MB · {list.length} {list.length === 1 ? 'file' : 'files'}
          </span>
        </div>
        <div className="mt-3">
          <ImageUploader
            bucket={current.bucket}
            pathPrefix={current.prefix}
            onUploaded={() => router.refresh()}
          />
        </div>
        {list.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No files yet"
              description="Upload above — the full URL appears here for copying."
            />
          </div>
        ) : (
          <ul
            className={cn(
              'mt-3 grid gap-3',
              current.bucket === 'documents' ? '' : 'sm:grid-cols-2',
            )}
          >
            {list.map((file) => (
              <MediaRow key={`${file.bucket}/${file.key}`} file={file} onDeleted={handleDeleted} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
