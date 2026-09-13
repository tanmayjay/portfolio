import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function ProjectsAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { count } = await supabase.from('projects').select('id', { count: 'exact', head: true });
  return (
    <div>
      <AdminPageHeader title="Projects" description={`${count ?? 0} projects`} action={{ label: '+ New project', href: '/admin/projects' }} />
      <div className="mt-6 rounded-[10px] border border-dashed border-border bg-bg-card p-8 text-center text-[13px] text-text-faint">
        No projects yet — CRUD scaffold ready (slug, status, featured, display_order, revalidatePath on save).
      </div>
    </div>
  );
}
