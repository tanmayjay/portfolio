import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';
import { SortTh } from '@/components/admin/table-sort-th';
import { QuickEditText } from '@/components/admin/quick-edit';
import { DeleteButton } from '@/components/admin/delete-button';

import { UNCATEGORIZED_SLUG } from '@/lib/data/skill-categories';

import {
  bulkSkillCategoriesAction,
  createSkillCategoryAction,
  deleteSkillCategoryAction,
  quickUpdateSkillCategoryAction,
} from './actions';
import { SkillCategoryForm } from './category-form';

const BASE_PATH = '/admin/skills/categories';
const TABLE_ID = 'skill-categories';
const ALLOWED_SORTS = ['label', 'slug', 'display_order', 'created_at'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function SkillCategoriesAdminPage({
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
  const [{ data, count }, { data: skills }] = await Promise.all([
    supabase
      .from('skill_categories')
      .select('slug, label, display_order', { count: 'exact' })
      .order(params.sort, { ascending: params.dir === 'asc' })
      .range(from, to),
    supabase.from('skills').select('category'),
  ]);
  const total = count ?? 0;
  const counts = new Map<string, number>();
  for (const s of skills ?? []) counts.set(s.category, (counts.get(s.category) ?? 0) + 1);

  return (
    <div>
      <Link href="/admin/skills" className="text-sm text-text-faint hover:text-text">
        ← Skills
      </Link>
      <div className="mt-2">
        <AdminPageHeader
          title="Skill Categories"
          description={`${total} categories — deleting moves skills to Other (Uncategorized)`}
        />
      </div>
      <SkillCategoryForm action={createSkillCategoryAction} />
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkSkillCategoriesAction}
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
                  aria-label="Select all categories"
                  className="h-3.5 w-3.5 accent-green"
                />
              </th>
              <SortTh
                label="Label"
                column="label"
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
                Skills
              </th>
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-faint">
                  No categories yet.
                </td>
              </tr>
            ) : (
              (data ?? []).map((c) => (
                <tr key={c.slug} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      data-bulk-table={TABLE_ID}
                      value={c.slug}
                      aria-label={`Select ${c.label}`}
                      className="h-3.5 w-3.5 accent-green"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-text">
                    <QuickEditText
                      id={c.slug}
                      field="label"
                      value={c.label}
                      save={quickUpdateSkillCategoryAction}
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-faint">
                    <QuickEditText
                      id={c.slug}
                      field="slug"
                      value={c.slug}
                      save={quickUpdateSkillCategoryAction}
                      mono
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-faint">
                    {counts.get(c.slug) ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteButton
                      onDelete={deleteSkillCategoryAction.bind(null, c.slug)}
                      itemName={c.label}
                      blockedReason={
                        c.slug === UNCATEGORIZED_SLUG
                          ? 'The default Uncategorized category cannot be deleted.'
                          : null
                      }
                      confirmMessage={
                        c.slug !== UNCATEGORIZED_SLUG && (counts.get(c.slug) ?? 0) > 0
                          ? `${counts.get(c.slug)} skill(s) in this category. Deleting will move them to Other (Uncategorized).`
                          : null
                      }
                    />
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
