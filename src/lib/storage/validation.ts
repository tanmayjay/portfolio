import type { Bucket } from './types';

export const ALLOWED_MIME: Record<Bucket, string[]> = {
  avatars: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/svg+xml',
    'image/x-icon',
    'image/vnd.microsoft.icon',
  ],
  'project-images': ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  'blog-images': ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'],
  'company-logos': ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'],
  documents: ['application/pdf'],
};

export const MAX_BYTES: Record<Bucket, number> = {
  avatars: 3 * 1024 * 1024,
  'project-images': 5 * 1024 * 1024,
  'blog-images': 5 * 1024 * 1024,
  'company-logos': 2 * 1024 * 1024,
  documents: 10 * 1024 * 1024,
};

export function validateFile(bucket: Bucket, file: File): string | null {
  if (!ALLOWED_MIME[bucket].includes(file.type)) {
    return `Invalid file type ${file.type}. Allowed: ${ALLOWED_MIME[bucket].join(', ')}`;
  }
  if (file.size > MAX_BYTES[bucket]) {
    return `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max ${(MAX_BYTES[bucket] / 1024 / 1024).toFixed(0)} MB.`;
  }
  return null;
}
