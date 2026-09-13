import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function EducationAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('education').select('id, institution, degree, start_date, end_date').order('display_order');
  return (
    <div>
      <AdminPageHeader title="Education" description={`${data?.length ?? 0} records`} />
      <div className="mt-6 rounded-[10px] border border-border bg-bg-card p-6 text-[13px] text-text-muted">
        CRUD (list/new/edit) follows the same Server Action pattern as Experience — scaffold ready. Existing records:
        <ul className="mt-3 list-disc pl-5 space-y-1">
          {(data ?? []).map((e) => <li key={e.id}>{e.institution} — {e.degree}</li>)}
        </ul>
      </div>
    </div>
  );
}
