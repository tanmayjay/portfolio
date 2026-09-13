import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { updateMessageStatusAction } from './actions';

export default async function MessagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status: filter } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from('contact_messages').select('id, name, email, subject, message, status, created_at').order('created_at', { ascending: false }).limit(50);
  if (filter && ['new', 'read', 'replied', 'archived'].includes(filter)) {
    query = query.eq('status', filter);
  }
  const { data } = await query;

  return (
    <div>
      <AdminPageHeader title="Messages" description="new → read → replied → archived" />
      <div className="mt-4 flex gap-2">
        {(['all', 'new', 'read', 'replied', 'archived'] as const).map((s) => (
          <a
            key={s}
            href={s === 'all' ? '/admin/messages' : `/admin/messages?status=${s}`}
            className={`rounded-full border px-3 py-1 text-xs ${(!filter && s === 'all') || filter === s ? 'bg-green text-green-ink border-green' : 'border-border text-text-faint hover:text-text'}`}
          >
            {s}
          </a>
        ))}
      </div>
      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">From</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Message</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Status</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Date</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-faint">No messages.</td>
              </tr>
            ) : (
              (data ?? []).map((m) => (
                <tr key={m.id} className="border-b border-border last:border-0 align-top">
                  <td className="px-4 py-3">
                    <div className="text-sm text-text">{m.name}</div>
                    <div className="font-mono text-xs text-text-faint">{m.email}</div>
                    {m.subject && <div className="mt-1 text-xs text-text-muted">{m.subject}</div>}
                  </td>
                  <td className="max-w-[360px] px-4 py-3 text-sm leading-6 text-text-muted whitespace-pre-wrap">{m.message}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.status} />
                    <form action={updateMessageStatusAction.bind(null, m.id, m.status === 'new' ? 'read' : m.status === 'read' ? 'replied' : 'archived')} className="mt-2">
                      <Button type="submit" variant="subtle" size="sm" className="h-6 px-2 text-xs">
                        → {m.status === 'new' ? 'read' : m.status === 'read' ? 'replied' : 'archived'}
                      </Button>
                    </form>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-faint">{new Date(m.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
