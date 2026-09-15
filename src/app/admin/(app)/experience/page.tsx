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

import {
  bulkExperiencesAction,
  deleteExperienceAction,
  quickUpdateExperienceAction,
} from './actions';

const BASE_PATH = '/admin/experience';
const TABLE_ID = 'experiences';
const ALLOWED_SORTS = ['position', 'company', 'start_date', 'display_order'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ExperienceListPage({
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
    .from('experiences')
    .select('*', { count: 'exact' })
    .order(params.sort, { ascending: params.dir === 'asc' })
    .range(from, to);

  const experiences = data ?? [];
  const total = count ?? 0;

  return (
    <div>
      <AdminPageHeader
        title="Experience"
        description={`${total} ${total === 1 ? 'entry' : 'entries'}`}
        action={{ label: '+ New experience', href: '/admin/experience/new' }}
      />

      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkExperiencesAction}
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
                  aria-label="Select all experience entries"
                  className="h-3.5 w-3.5 accent-green"
                />
              </th>
              <SortTh
                label="Role"
                column="position"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <SortTh
                label="Company"
                column="company"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <SortTh
                label="Period"
                column="start_date"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {experiences.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[13px] text-text-faint">
                  No experiences yet.
                </td>
              </tr>
            ) : (
              experiences.map((exp) => (
                <tr key={exp.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      data-bulk-table={TABLE_ID}
                      value={exp.id}
                      aria-label={`Select ${exp.position}`}
                      className="h-3.5 w-3.5 accent-green"
                    />
                  </td>
                  <td className="px-4 py-3 text-[13px] text-text">
                    <QuickEditText
                      id={exp.id}
                      field="position"
                      value={exp.position}
                      save={quickUpdateExperienceAction}
                    />
                    {exp.is_current && (
                      <span className="ml-2 rounded-full bg-[rgba(62,207,118,0.12)] px-1.5 py-0.5 font-mono text-[10px] text-green">
                        current
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-text-muted">
                    <QuickEditText
                      id={exp.id}
                      field="company"
                      value={exp.company}
                      save={quickUpdateExperienceAction}
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-text-faint">
                    {exp.start_date}{' '}
                    {exp.end_date ? `→ ${exp.end_date}` : exp.is_current ? '→ Present' : ''}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/experience/${exp.id}/edit`}
                        className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                      >
                        Edit
                      </Link>
                      <form action={deleteExperienceAction.bind(null, exp.id)}>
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
