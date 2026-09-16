import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';

import { validateFile } from './validation';
import type { Bucket } from './types';

export type { Bucket } from './types';
export { validateFile, ALLOWED_MIME, MAX_BYTES } from './validation';

function extFromMime(mime: string): string {
  const map: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/svg+xml': 'svg',
    'application/pdf': 'pdf',
  };
  return map[mime] ?? 'bin';
}

/**
 * Server-only: upload after requireAdmin + validation.
 * Returns storage path (bucket/path) and public/signed URL handling.
 */
export async function uploadToBucket(
  bucket: Bucket,
  pathPrefix: string,
  file: File,
): Promise<{ path: string; publicUrl: string | null }> {
  await requireAdmin();
  const err = validateFile(bucket, file);
  if (err) throw new Error(err);

  const supabase = await createClient();
  const ext = extFromMime(file.type);
  const safePrefix = pathPrefix.replace(/^\/+|\/+$/g, '');
  const key = `${safePrefix}/${crypto.randomUUID()}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const { error } = await supabase.storage.from(bucket).upload(key, bytes, {
    contentType: file.type,
    // Keys are UUIDs (immutable), so a year-long edge/browser cache is safe.
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(key);
  return { path: `${bucket}/${key}`, publicUrl: data.publicUrl ?? null };
}

export async function deleteFromStorage(storagePath: string): Promise<void> {
  await requireAdmin();
  const [bucket, ...rest] = storagePath.split('/');
  const key = rest.join('/');
  if (!bucket || !key) throw new Error('Invalid storage path');
  const supabase = await createClient();
  const { error } = await supabase.storage.from(bucket as Bucket).remove([key]);
  if (error) throw new Error(error.message);
}

export async function getSignedUrl(storagePath: string, expiresIn = 3600): Promise<string | null> {
  const [bucket, ...rest] = storagePath.split('/');
  const key = rest.join('/');
  if (!bucket || !key) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(key, expiresIn);
  if (error || !data) return null;
  return data.signedUrl;
}
