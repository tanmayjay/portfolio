import { requireAdmin } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function CategoriesAdminPage() {
  await requireAdmin();
  return (
    <div>
      <AdminPageHeader title="Categories & tags" />
      <div className="mt-6 rounded-[10px] border border-border bg-bg-card p-6 text-[13px] text-text-muted">Category/tag CRUD + post_categories/post_tags joins.</div>
    </div>
  );
}
