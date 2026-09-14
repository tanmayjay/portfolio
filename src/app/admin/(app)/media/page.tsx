import { requireAdmin } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/page-header';
import { MediaBrowser } from '@/components/admin/media-browser';
import { listMediaFiles, MEDIA_BUCKETS } from '@/lib/storage/media';
import type { Bucket } from '@/lib/storage/types';
import type { MediaFile } from '@/lib/storage/media';

export default async function MediaLibraryPage() {
  await requireAdmin();

  const entries = await Promise.all(
    MEDIA_BUCKETS.map(async (bucket) => {
      try {
        return [bucket, await listMediaFiles(bucket)] as const;
      } catch {
        return [bucket, []] as const;
      }
    }),
  );
  const initialFiles = Object.fromEntries(entries) as Record<Bucket, MediaFile[]>;

  return (
    <div>
      <AdminPageHeader
        title="Media library"
        description="Every upload with its full working URL — copy it into any field, or delete what you no longer need."
      />
      <MediaBrowser initialFiles={initialFiles} />
    </div>
  );
}
