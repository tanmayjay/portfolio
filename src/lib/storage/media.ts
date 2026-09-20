import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

import type { Database } from '@/types/database';

import type { Bucket } from './types';

export type { Bucket } from './types';

export type MediaFile = {
  bucket: Bucket;
  /** Path within the bucket, e.g. `blog/uuid.webp`. */
  key: string;
  name: string;
  size: number | null;
  createdAt: string | null;
  mime: string | null;
  /** Full working URL for public buckets; null for private (documents). */
  publicUrl: string | null;
};

export type MediaReference = {
  location: string;
  id: string;
  label: string;
};

export const MEDIA_BUCKETS: Bucket[] = [
  'avatars',
  'project-images',
  'blog-images',
  'company-logos',
  'documents',
];

const PRIVATE_BUCKETS: Bucket[] = ['documents'];

function assertBucket(bucket: string): asserts bucket is Bucket {
  if (!(MEDIA_BUCKETS as string[]).includes(bucket)) throw new Error(`Unknown bucket ${bucket}`);
}

/**
 * Server-only: recursively list all files in a bucket (newest first).
 * Supabase `list()` is per-folder, so walk subfolders depth-first.
 */
export async function listMediaFiles(bucket: Bucket): Promise<MediaFile[]> {
  await requireAdmin();
  assertBucket(bucket);
  const supabase = await createClient();
  const files: MediaFile[] = [];

  async function walk(prefix: string): Promise<void> {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 100 });
    if (error) throw new Error(error.message);
    for (const entry of data ?? []) {
      if (entry.name === '.emptyFolderPlaceholder') continue;
      // Folders come back with a null id and no metadata.
      if (entry.id == null) {
        await walk(prefix ? `${prefix}/${entry.name}` : entry.name);
        continue;
      }
      const key = prefix ? `${prefix}/${entry.name}` : entry.name;
      const meta = (entry.metadata ?? {}) as { mimetype?: string; size?: number };
      files.push({
        bucket,
        key,
        name: entry.name,
        size: typeof meta.size === 'number' ? meta.size : null,
        createdAt: entry.created_at ?? null,
        mime: meta.mimetype ?? null,
        publicUrl: null,
      });
    }
  }

  await walk('');

  if (!PRIVATE_BUCKETS.includes(bucket)) {
    for (const f of files) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(f.key);
      f.publicUrl = data.publicUrl ?? null;
    }
  }

  files.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  return files;
}

function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/**
 * Server-only: build a previewable URL for a storage object. Public buckets
 * return the permanent public URL; private buckets get a short-lived signed
 * URL (120s) so admins can preview documents without exposing them.
 */
export async function getMediaPreviewUrl(bucket: Bucket, key: string): Promise<string> {
  await requireAdmin();
  assertBucket(bucket);
  if (!key || key.includes('..')) throw new Error('Invalid storage key');
  const supabase = await createClient();
  if (!PRIVATE_BUCKETS.includes(bucket)) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(key);
    if (!data.publicUrl) throw new Error('Could not build preview URL.');
    return data.publicUrl;
  }
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(key, 120);
  if (error || !data?.signedUrl) throw new Error(error?.message ?? 'Could not sign preview URL.');
  return data.signedUrl;
}

// DB columns that can hold a media URL or storage path, per bucket.
const REFERENCE_TARGETS: {
  table: keyof Database['public']['Tables'];
  columns: string[];
  label: string;
  titleCol: string;
}[] = [
  { table: 'profiles', columns: ['profile_image_url'], label: 'Profile', titleCol: 'name' },
  { table: 'projects', columns: ['image_url'], label: 'Project', titleCol: 'title' },
  { table: 'services', columns: ['image_url'], label: 'Service', titleCol: 'title' },
  { table: 'products', columns: ['image_url'], label: 'Product', titleCol: 'title' },
  { table: 'education', columns: ['logo_url'], label: 'Education', titleCol: 'institution' },
  {
    table: 'experiences',
    columns: ['company_logo_url'],
    label: 'Experience',
    titleCol: 'company',
  },
  {
    table: 'posts',
    columns: ['featured_image_url', 'og_image_url'],
    label: 'Post',
    titleCol: 'title',
  },
  {
    table: 'site_settings',
    columns: ['cover_image_url', 'default_og_image_url', 'logo_url', 'favicon_url'],
    label: 'Site settings',
    titleCol: 'site_name',
  },
  { table: 'cv_settings', columns: ['pdf_url'], label: 'CV settings', titleCol: 'title' },
];

/**
 * Server-only: find DB rows referencing a storage object, either by full
 * public URL (`…/object/public/<bucket>/<key>`) or storage path
 * (`<bucket>/<key>`). Used to warn before deleting from the media library.
 */
export async function findMediaReferences(bucket: Bucket, key: string): Promise<MediaReference[]> {
  await requireAdmin();
  assertBucket(bucket);
  const supabase = await createClient();
  const needle = escapeLike(`${bucket}/${key}`);
  const refs: MediaReference[] = [];

  for (const target of REFERENCE_TARGETS) {
    const orFilter = target.columns.map((c) => `${c}.ilike.%${needle}%`).join(',');
    // Dynamic table name — narrow the untyped response instead of `any`.
    type LooseQuery = {
      select: (cols: string) => {
        or: (filter: string) => {
          limit: (n: number) => Promise<{ data: unknown; error: unknown }>;
        };
      };
    };
    const { data, error } = await (supabase.from(target.table) as unknown as LooseQuery)
      .select(`id, ${target.titleCol}, ${target.columns.join(', ')}`)
      .or(orFilter)
      .limit(10);
    if (error) continue;
    const rows = Array.isArray(data) ? (data as Record<string, unknown>[]) : [];
    for (const row of rows) {
      const str = (v: unknown): string | null =>
        typeof v === 'string' ? v : v == null ? null : String(v);
      const usedCols = target.columns.filter((c) => str(row[c])?.includes(`${bucket}/${key}`));
      if (usedCols.length === 0) continue;
      const title = str(row[target.titleCol])?.trim() || target.label;
      refs.push({ location: target.label, id: String(row.id), label: title });
      if (refs.length >= 20) return refs;
    }
  }
  return refs;
}

/**
 * Server-only: delete a storage object. Unless `force` is set, refuses when
 * the file is still referenced and returns the references instead.
 */
export async function deleteMediaFile(
  bucket: Bucket,
  key: string,
  opts?: { force?: boolean },
): Promise<{ deleted: boolean; references: MediaReference[] }> {
  await requireAdmin();
  assertBucket(bucket);
  if (!key || key.includes('..')) throw new Error('Invalid storage key');

  if (!opts?.force) {
    const references = await findMediaReferences(bucket, key);
    if (references.length > 0) return { deleted: false, references };
  }

  const supabase = await createClient();
  const { error } = await supabase.storage.from(bucket).remove([key]);
  if (error) throw new Error(error.message);
  return { deleted: true, references: [] };
}
