import { requireAdmin } from '@/lib/auth/require-admin';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function ServicesAdminPage() {
  await requireAdmin();
  return (
    <div>
      <AdminPageHeader title="Services" action={{ label: '+ New service', href: '/admin/services' }} />
      <div className="mt-6 rounded-[10px] border border-dashed border-border p-8 text-center text-[13px] text-text-faint">Service CRUD — same pattern as Experience.</div>
    </div>
  );
}
