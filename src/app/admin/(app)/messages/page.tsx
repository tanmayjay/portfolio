import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Badge } from '@/components/ui/badge';

export default async function MessagesAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('contact_messages').select('id, name, email, subject, status, created_at').order('created_at', { ascending: false }).limit(20);
  return (
    <div>
      <AdminPageHeader title="Messages" description="new → read → replied → archived" />
      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">From</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Subject</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Status</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-[13px] text-text-faint">No messages yet.</td>
              </tr>
            ) : (
              (data ?? []).map((m) => (
                <tr key={m.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-[13px] text-text">{m.name} <span className="text-text-faint">· {m.email}</span></td>
                  <td className="px-4 py-3 text-[13px] text-text-muted">{m.subject ?? '—'}</td>
                  <td className="px-4 py-3"><Badge>{m.status}</Badge></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
