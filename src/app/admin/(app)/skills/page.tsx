import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function SkillsAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('skills').select('id, name, category').order('display_order').limit(20);
  return (
    <div>
      <AdminPageHeader title="Skills" description={`${data?.length ?? 0} of many`} />
      <div className="mt-6 rounded-[10px] border border-border bg-bg-card p-6 text-[13px] text-text-muted">
        CRUD follows Experience pattern. Sample:
        <div className="mt-3 flex flex-wrap gap-2">
          {(data ?? []).map((s) => <span key={s.id} className="rounded border border-border px-2 py-1 font-mono text-xs">{s.name}</span>)}
        </div>
      </div>
    </div>
  );
}
