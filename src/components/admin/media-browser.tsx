'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ImageUploader } from '@/components/admin/image-uploader';
import { deleteMediaFileAction } from '@/lib/storage/actions';
import type { Bucket } from '@/lib/storage/types';
import { MAX_BYTES } from '@/lib/storage/validation';
import type { MediaFile, MediaReference } from '@/lib/storage/media';
import { cn } from '@/lib/utils/cn';

const BUCKET_META: { bucket: Bucket; title: string; prefix: string }[] = [
  { bucket: 'avatars', title: 'Avatars & site', prefix: 'profile' },
  { bucket: 'project-images', title: 'Projects, services & products', prefix: 'uploads' },
  { bucket: 'blog-images', title: 'Blog', prefix: 'blog' },
  { bucket: 'company-logos', title: 'Logos', prefix: 'logos' },
  { bucket: 'documents', title: 'Documents (private)', prefix: 'cv' },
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

function MediaRow({
  file,
  onDeleted,
}: {
  file: MediaFile;
  onDeleted: (bucket: Bucket, key: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [references, setReferences] = useState<MediaReference[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      // Still referenced — show the warning with a force option.
      setReferences(result.references);
      setConfirming(true);
      return;
    }
    onDeleted(file.bucket, file.key);
  }

  return (
    <li className="rounded-lg border border-border bg-bg-raised p-3">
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
        <Button type="button" size="sm" variant="subtle" onClick={handleCopy}>
          {copied ? 'Copied ✓' : file.publicUrl ? 'Copy URL' : 'Copy path'}
        </Button>
        {!confirming ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => handleDelete(false)}
            className="text-red-400 hover:text-red-300"
          >
            {busy ? 'Working…' : 'Delete'}
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="subtle"
              disabled={busy}
              onClick={() => {
                setConfirming(false);
                setReferences(null);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={busy}
              onClick={() => handleDelete(true)}
              className="bg-red-500/15 text-red-300 hover:bg-red-500/25"
            >
              {busy ? 'Deleting…' : 'Delete anyway'}
            </Button>
          </div>
        )}
      </div>

      {confirming && references && references.length > 0 && (
        <p
          role="alert"
          className="mt-2 rounded border border-[#e0a458]/40 bg-[#e0a458]/10 px-2 py-1.5 text-[12px] leading-5 text-[#e0a458]"
        >
          Still used in: {references.map((r) => `${r.location} “${r.label}”`).join(', ')}. Deleting
          will break {references.length === 1 ? 'that image' : 'those images'}.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-2 rounded border border-red-500/30 bg-red-500/10 px-2 py-1 text-xs text-red-400"
        >
          {error}
        </p>
      )}
    </li>
  );
}

export function MediaBrowser({ initialFiles }: { initialFiles: Record<Bucket, MediaFile[]> }) {
  const router = useRouter();
  const [files, setFiles] = useState(initialFiles);

  function handleDeleted(bucket: Bucket, key: string) {
    setFiles((prev) => ({ ...prev, [bucket]: prev[bucket].filter((f) => f.key !== key) }));
  }

  return (
    <div className="mt-6 space-y-8">
      {BUCKET_META.map(({ bucket, title, prefix }) => {
        const list = files[bucket] ?? [];
        const maxMb = (MAX_BYTES[bucket] / 1024 / 1024).toFixed(0);
        return (
          <section key={bucket}>
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-display text-[15px] text-text">{title}</h2>
              <span className="font-mono text-[11px] text-text-faint">
                {bucket} · max {maxMb} MB · {list.length} {list.length === 1 ? 'file' : 'files'}
              </span>
            </div>
            <div className="mt-3">
              <ImageUploader
                bucket={bucket}
                pathPrefix={prefix}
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
              <ul className={cn('mt-3 grid gap-3', bucket === 'documents' ? '' : 'sm:grid-cols-2')}>
                {list.map((file) => (
                  <MediaRow
                    key={`${file.bucket}/${file.key}`}
                    file={file}
                    onDeleted={handleDeleted}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
