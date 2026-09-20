import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';

import { MessagesInbox, type InboxMessage } from './messages-inbox';
import { bulkMessagesAction } from './actions';

const FILTERS = ['all', 'new', 'read', 'replied', 'archived'] as const;
const BASE_PATH = '/admin/messages';
const TABLE_ID = 'messages';
const ALLOWED_SORTS = ['created_at', 'name', 'status'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function MessagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = FILTERS.includes(sp.status as (typeof FILTERS)[number])
    ? (sp.status as (typeof FILTERS)[number])
    : 'all';
  const params = parseTableParams(sp, {
    defaultSort: 'created_at',
    defaultDir: 'desc',
    allowedSorts: ALLOWED_SORTS,
  });
  const current = flatParams(sp);
  const { from, to } = tableRange(params.page, params.perPage);

  const supabase = await createClient();
  let query = supabase
    .from('contact_messages')
    .select('id, name, email, subject, message, status, created_at', { count: 'exact' })
    .order(params.sort, { ascending: params.dir === 'asc' })
    .range(from, to);
  if (filter !== 'all') {
    query = query.eq('status', filter);
  }
  const { data, count } = await query;
  const total = count ?? 0;

  return (
    <div>
      <AdminPageHeader
        title="Messages"
        description="Click a row to preview — opening marks new as read"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((s) => (
          <a
            key={s}
            href={s === 'all' ? '/admin/messages' : `/admin/messages?status=${s}`}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${filter === s ? 'bg-green border-green !text-[#0d1a12]' : 'border-border text-text-faint hover:text-text hover:border-text-faint'}`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </a>
        ))}
      </div>
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkMessagesAction}
        options={[
          { value: 'delete', label: 'Delete' },
          { value: 'read', label: 'Mark read' },
          { value: 'replied', label: 'Mark replied' },
          { value: 'archived', label: 'Archive' },
          { value: 'new', label: 'Back to unread' },
        ]}
      />
      <MessagesInbox
        messages={(data ?? []) as InboxMessage[]}
        tableId={TABLE_ID}
        basePath={BASE_PATH}
        sort={params.sort}
        dir={params.dir}
        current={current}
      />
      <TablePagination
        basePath={BASE_PATH}
        page={params.page}
        perPage={params.perPage}
        total={total}
        current={current}
      />
    </div>
  );
}
