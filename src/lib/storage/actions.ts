'use server';

import { requireAdmin } from '@/lib/auth/require-admin';
import { uploadToBucket } from '@/lib/storage';
import type { Bucket } from '@/lib/storage/types';

export type UploadState = { path: string | null; publicUrl: string | null; error: string | null };

export async function uploadImageAction(bucket: Bucket, pathPrefix: string, prevState: UploadState, formData: FormData): Promise<UploadState> {
  await requireAdmin();
  const file = formData.get('file') as File | null;
  if (!file || file.size === 0) return { path: null, publicUrl: null, error: 'No file selected.' };
  try {
    const result = await uploadToBucket(bucket, pathPrefix, file);
    return { path: result.path, publicUrl: result.publicUrl, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Upload failed.';
    return { path: null, publicUrl: null, error: msg };
  }
}
