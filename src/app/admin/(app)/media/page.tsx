import { requireAdmin } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/page-header';
import { ImageUploader } from '@/components/admin/image-uploader';

export default async function MediaLibraryPage() {
  await requireAdmin();
  return (
    <div>
      <AdminPageHeader title="Media library" description="Uploads go to Supabase Storage — DB stores storage_path, not binary. Max 2-5 MB per bucket." />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ImageUploader bucket="avatars" pathPrefix="profile" />
        <ImageUploader bucket="project-images" pathPrefix="projects" />
        <ImageUploader bucket="blog-images" pathPrefix="blog" />
        <ImageUploader bucket="company-logos" pathPrefix="logos" />
        <ImageUploader bucket="documents" pathPrefix="cv" />
      </div>
      <div className="mt-6 rounded-[10px] border border-border bg-bg-card p-4 text-xs leading-6 text-text-muted">
        <div className="font-mono text-text-faint">How it works (M7)</div>
        <ul className="mt-2 list-disc pl-5 space-y-1">
          <li>Client validates MIME + size per bucket (lib/storage/validation.ts) before upload.</li>
          <li>Server Action requireAdmin → uploadToBucket (bucket/path + crypto.randomUUID) → storage.objects with RLS (authenticated can manage).</li>
          <li>DB stores storage_path (e.g. avatars/profile/uuid.jpg); publicUrl for public buckets, signedUrl for private (documents).</li>
          <li>On replace: upload new, update DB, delete old via deleteFromStorage(storagePath) — no orphans.</li>
          <li>Rendering uses next/image (remotePatterns for *.supabase.co, localhost/127.0.0.1) with lazy loading and AVIF/WebP priority.</li>
        </ul>
      </div>
    </div>
  );
}
