import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';

import { MessagesInbox, type InboxMessage } from './messages-inbox';

const FILTERS = ['all', 'new', 'read', 'replied', 'archived'] as const;

export default async function MessagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status: filter } = await searchParams;
  const activeFilter = FILTERS.includes(filter as (typeof FILTERS)[number])
    ? (filter as (typeof FILTERS)[number])
    : 'all';
  const supabase = await createClient();
  let query = supabase
    .from('contact_messages')
    .select('id, name, email, subject, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);
  if (activeFilter !== 'all') {
    query = query.eq('status', activeFilter);
  }
  const { data } = await query;

  return (
    <div>
      <AdminPageHeader
        title="Messages"
        description="Click a row to preview — opening marks new as read"
      />
      <div className="mt-4 flex gap-2">
        {FILTERS.map((s) => (
          <a
            key={s}
            href={s === 'all' ? '/admin/messages' : `/admin/messages?status=${s}`}
            className={`rounded-full border px-3 py-1 text-xs ${activeFilter === s ? 'bg-green text-green-ink border-green' : 'border-border text-text-faint hover:text-text'}`}
          >
            {s}
          </a>
        ))}
      </div>
      <MessagesInbox messages={(data ?? []) as InboxMessage[]} />
    </div>
  );
}
