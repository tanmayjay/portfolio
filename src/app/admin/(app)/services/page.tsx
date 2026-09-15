import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';
import { SortTh } from '@/components/admin/table-sort-th';
import { QuickEditText, QuickToggle } from '@/components/admin/quick-edit';
import { Button } from '@/components/ui/button';

import { bulkServicesAction, deleteServiceAction, quickUpdateServiceAction } from './actions';

const BASE_PATH = '/admin/services';
const TABLE_ID = 'services';
const ALLOWED_SORTS = ['title', 'slug', 'display_order', 'created_at'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ServicesAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const params = parseTableParams(sp, {
    defaultSort: 'display_order',
    defaultDir: 'asc',
    allowedSorts: ALLOWED_SORTS,
  });
  const current = flatParams(sp);
  const { from, to } = tableRange(params.page, params.perPage);

  const supabase = await createClient();
  const { data, count } = await supabase
    .from('services')
    .select('id, title, slug, is_visible, is_featured, display_order', { count: 'exact' })
    .order(params.sort, { ascending: params.dir === 'asc' })
    .range(from, to);
  const total = count ?? 0;

  return (
    <div>
      <AdminPageHeader
        title="Services"
        description={`${total} services`}
        action={{ label: '+ New service', href: '/admin/services/new' }}
      />
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkServicesAction}
        options={[
          { value: 'delete', label: 'Delete' },
          { value: 'show', label: 'Show' },
          { value: 'hide', label: 'Hide' },
          { value: 'featured', label: 'Set featured' },
          { value: 'unfeatured', label: 'Unset featured' },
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
                  aria-label="Select all services"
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
                label="Slug"
                column="slug"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Visible
              </th>
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-faint">
                  No services yet.
                </td>
              </tr>
            ) : (
              (data ?? []).map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      data-bulk-table={TABLE_ID}
                      value={s.id}
                      aria-label={`Select ${s.title}`}
                      className="h-3.5 w-3.5 accent-green"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-text">
                    <QuickEditText
                      id={s.id}
                      field="title"
                      value={s.title}
                      save={quickUpdateServiceAction}
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-faint">
                    <QuickEditText
                      id={s.id}
                      field="slug"
                      value={s.slug}
                      save={quickUpdateServiceAction}
                      mono
                    />
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <QuickToggle
                      id={s.id}
                      field="is_visible"
                      checked={s.is_visible}
                      save={quickUpdateServiceAction}
                      ariaLabel={`Toggle visibility for ${s.title}`}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/services/${s.id}/edit`}
                        className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                      >
                        Edit
                      </Link>
                      <form action={deleteServiceAction.bind(null, s.id)}>
                        <Button
                          type="submit"
                          variant="danger"
                          size="sm"
                          className="h-6 px-2 text-xs"
                        >
                          Delete
                        </Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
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
