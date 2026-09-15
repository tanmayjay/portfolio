import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';
import { SortTh } from '@/components/admin/table-sort-th';
import { QuickEditText } from '@/components/admin/quick-edit';
import { Button } from '@/components/ui/button';

import { bulkEducationAction, deleteEducationAction, quickUpdateEducationAction } from './actions';

const BASE_PATH = '/admin/education';
const TABLE_ID = 'education';
const ALLOWED_SORTS = ['institution', 'degree', 'start_date', 'display_order'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function EducationAdminPage({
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
    .from('education')
    .select('id, institution, degree, start_date, end_date, display_order', { count: 'exact' })
    .order(params.sort, { ascending: params.dir === 'asc' })
    .range(from, to);
  const total = count ?? 0;

  return (
    <div>
      <AdminPageHeader
        title="Education"
        description={`${total} records`}
        action={{ label: '+ New education', href: '/admin/education/new' }}
      />
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkEducationAction}
        options={[{ value: 'delete', label: 'Delete' }]}
      />
      <div className="mt-4 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="w-8 px-4 py-2">
                <input
                  type="checkbox"
                  data-bulk-select-all={TABLE_ID}
                  aria-label="Select all education records"
                  className="h-3.5 w-3.5 accent-green"
                />
              </th>
              <SortTh
                label="Institution"
                column="institution"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <SortTh
                label="Degree"
                column="degree"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-faint">
                  No education yet.
                </td>
              </tr>
            ) : (
              (data ?? []).map((e) => (
                <tr key={e.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      data-bulk-table={TABLE_ID}
                      value={e.id}
                      aria-label={`Select ${e.institution}`}
                      className="h-3.5 w-3.5 accent-green"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-text">
                    <QuickEditText
                      id={e.id}
                      field="institution"
                      value={e.institution}
                      save={quickUpdateEducationAction}
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-text-muted">
                    <QuickEditText
                      id={e.id}
                      field="degree"
                      value={e.degree}
                      save={quickUpdateEducationAction}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/education/${e.id}/edit`}
                        className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                      >
                        Edit
                      </Link>
                      <form action={deleteEducationAction.bind(null, e.id)}>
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
