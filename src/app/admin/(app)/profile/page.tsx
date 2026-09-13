import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

export default async function ProfileAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*').maybeSingle();
  return (
    <div>
      <AdminPageHeader title="Profile" description="Singleton — name, headline, bio, socials" />
      <div className="mt-6 max-w-[640px] rounded-[10px] border border-border bg-bg-card p-6 text-[13px] text-text-muted">
        <div className="font-display text-text">{data?.name}</div>
        <div className="mt-1">{data?.headline}</div>
        <div className="mt-3 text-text-faint">Full edit form (name/headline/bio/image/github/linkedin/twitter) follows Experience pattern — singleton guard.</div>
      </div>
    </div>
  );
}
