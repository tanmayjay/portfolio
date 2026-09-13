import { requireAdmin } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function SettingsAdminPage() {
  await requireAdmin();
  return (
    <div>
      <AdminPageHeader title="Settings" description="Site settings singleton + CV PDF (Storage documents/cv/cv.pdf)" />
      <div className="mt-6 rounded-[10px] border border-border bg-bg-card p-6 text-[13px] text-text-muted">Site name, SEO defaults, favicon, CV metadata — singleton forms.</div>
    </div>
  );
}
