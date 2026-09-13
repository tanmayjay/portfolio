import { requireAdmin } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function ProductsAdminPage() {
  await requireAdmin();
  return (
    <div>
      <AdminPageHeader title="Products" description="status: beta | live | sunset" action={{ label: '+ New product', href: '/admin/products' }} />
      <div className="mt-6 rounded-[10px] border border-dashed border-border p-8 text-center text-[13px] text-text-faint">Product CRUD — status check + lightweight detail page.</div>
    </div>
  );
}
