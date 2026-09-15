import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';
import { SortTh } from '@/components/admin/table-sort-th';
import { QuickEditSelect, QuickEditText } from '@/components/admin/quick-edit';
import { Button } from '@/components/ui/button';

import { bulkPostsAction, deletePostAction, quickUpdatePostAction } from './actions';

const BASE_PATH = '/admin/posts';
const TABLE_ID = 'posts';
const ALLOWED_SORTS = ['title', 'status', 'updated_at', 'created_at'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function PostsAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const params = parseTableParams(sp, {
    defaultSort: 'updated_at',
    defaultDir: 'desc',
    allowedSorts: ALLOWED_SORTS,
  });
  const current = flatParams(sp);
  const { from, to } = tableRange(params.page, params.perPage);

  const supabase = await createClient();
  const { data, count } = await supabase
    .from('posts')
    .select('id, title, slug, status, updated_at', { count: 'exact' })
    .order(params.sort, { ascending: params.dir === 'asc' })
    .range(from, to);
  const total = count ?? 0;

  return (
    <div>
      <AdminPageHeader
        title="Posts"
        description="draft → published → archived"
        action={{ label: '+ New post', href: '/admin/posts/new' }}
      />
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkPostsAction}
        options={[
          { value: 'delete', label: 'Delete' },
          { value: 'published', label: 'Set published' },
          { value: 'draft', label: 'Set draft' },
          { value: 'archived', label: 'Set archived' },
        ]}
      />
      <div className="mt-4 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="w-8 px-4 py-2">
                <input
                  type="checkbox"
                  data-bulk-select-all={TABLE_ID}
                  aria-label="Select all posts"
                  className="h-3.5 w-3.5 accent-green"
                />
              </th>
              <SortTh
                label="Title"
                column="title"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <SortTh
                label="Status"
                column="status"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <SortTh
                label="Updated"
                column="updated_at"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    data-bulk-table={TABLE_ID}
                    value={p.id}
                    aria-label={`Select ${p.title}`}
                    className="h-3.5 w-3.5 accent-green"
                  />
                </td>
                <td className="px-4 py-3 text-[13px] text-text">
                  <QuickEditText
                    id={p.id}
                    field="title"
                    value={p.title}
                    save={quickUpdatePostAction}
                  />
                </td>
                <td className="px-4 py-3 text-[13px] text-text">
                  <QuickEditSelect
                    id={p.id}
                    field="status"
                    value={p.status}
                    options={[
                      { value: 'draft', label: 'draft' },
                      { value: 'published', label: 'published' },
                      { value: 'archived', label: 'archived' },
                    ]}
                    save={quickUpdatePostAction}
                  />
                </td>
                <td className="px-4 py-3 font-mono text-xs text-text-faint">
                  {new Date(p.updated_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/posts/${p.id}/edit`}
                      className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/admin/posts/${p.id}/preview`}
                      className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                    >
                      Preview
                    </Link>
                    <form action={deletePostAction.bind(null, p.id)}>
                      <Button type="submit" variant="danger" size="sm" className="h-6 px-2 text-xs">
                        Delete
                      </Button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {(data ?? []).length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-faint">
                  No posts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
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
