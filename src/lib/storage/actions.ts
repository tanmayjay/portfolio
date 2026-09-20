'use server';

import { revalidatePath } from 'next/cache';

import { requireAdmin } from '@/lib/auth/require-admin';
import { uploadToBucket } from '@/lib/storage';
import type { Bucket } from '@/lib/storage/types';

import {
  deleteMediaFile,
  getMediaPreviewUrl,
  listMediaFiles,
  type MediaFile,
  type MediaReference,
} from './media';

export type UploadState = { path: string | null; publicUrl: string | null; error: string | null };

export type ListMediaState = { files: MediaFile[]; error: string | null };

export async function listMediaFilesAction(bucket: Bucket): Promise<ListMediaState> {
  await requireAdmin();
  try {
    const files = await listMediaFiles(bucket);
    return { files, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Failed to list media.';
    return { files: [], error: msg };
  }
}

export type DeleteMediaState = {
  deleted: boolean;
  references: MediaReference[];
  error: string | null;
};

export async function deleteMediaFileAction(
  bucket: Bucket,
  key: string,
  force: boolean,
): Promise<DeleteMediaState> {
  await requireAdmin();
  try {
    const result = await deleteMediaFile(bucket, key, { force });
    if (result.deleted) revalidatePath('/admin/media');
    return { deleted: result.deleted, references: result.references, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Delete failed.';
    return { deleted: false, references: [], error: msg };
  }
}

export type PreviewMediaState = { url: string | null; error: string | null };

export async function previewMediaFileAction(
  bucket: Bucket,
  key: string,
): Promise<PreviewMediaState> {
  await requireAdmin();
  try {
    const url = await getMediaPreviewUrl(bucket, key);
    return { url, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Preview failed.';
    return { url: null, error: msg };
  }
}

export async function uploadImageAction(
  bucket: Bucket,
  pathPrefix: string,
  prevState: UploadState,
  formData: FormData,
): Promise<UploadState> {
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
