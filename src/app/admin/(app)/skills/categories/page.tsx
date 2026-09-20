import Link from 'next/link';
import { Fragment } from 'react';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';
import { AdminTableCard } from '@/components/admin/table-card';
import { SortTh } from '@/components/admin/table-sort-th';
import { DeleteButton } from '@/components/admin/delete-button';
import { OrderableRows } from '@/components/admin/orderable-rows';
import { QuickEditText } from '@/components/admin/quick-edit';
import { UNCATEGORIZED_SLUG } from '@/lib/data/skill-categories';

import {
  bulkSkillCategoriesAction,
  createSkillCategoryAction,
  deleteSkillCategoryAction,
  quickUpdateSkillCategoryAction,
  reorderSkillCategoriesAction,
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
  const [{ data, count }, { data: skills }, { data: allCategories }] = await Promise.all([
    supabase
      .from('skill_categories')
      .select('slug, label, display_order', { count: 'exact' })
      .order(params.sort, { ascending: params.dir === 'asc' })
      .range(from, to),
    supabase.from('skills').select('category'),
    // Full slug order — drag-and-drop persists global positions,
    // not just the current page.
    supabase.from('skill_categories').select('slug').order('display_order'),
  ]);
  const total = count ?? 0;
  const counts: Record<string, number> = {};
  for (const s of skills ?? []) counts[s.category] = (counts[s.category] ?? 0) + 1;

  return (
    <div>
      <Link href="/admin/skills" className="text-sm text-text-faint hover:text-text">
        ← Skills
      </Link>
      <div className="mt-2">
        <AdminPageHeader
          title="Skill Categories"
          description={`${total} categories — drag to reorder, deleting moves skills to Other`}
        />
      </div>
      <SkillCategoryForm action={createSkillCategoryAction} />
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkSkillCategoriesAction}
        options={[{ value: 'delete', label: 'Delete' }]}
      />
      <AdminTableCard>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="w-10 px-2 py-2" aria-label="Reorder" />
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
              <SortTh
                label="Order"
                column="display_order"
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
          {(data ?? []).length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-text-faint">
                  No categories yet.
                </td>
              </tr>
            </tbody>
          ) : (
            <OrderableRows
              visibleIds={(data ?? []).map((c) => c.slug)}
              allIds={(allCategories ?? []).map((c) => c.slug)}
              labels={Object.fromEntries((data ?? []).map((c) => [c.slug, c.label]))}
              onReorder={reorderSkillCategoriesAction}
            >
              {(data ?? []).map((c) => {
                const skillCount = counts[c.slug] ?? 0;
                const isDefault = c.slug === UNCATEGORIZED_SLUG;
                return (
                  <Fragment key={c.slug}>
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
                      <QuickEditText
                        id={c.slug}
                        field="display_order"
                        value={String(c.display_order)}
                        save={quickUpdateSkillCategoryAction}
                        mono
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-text-faint">{skillCount}</td>
                    <td className="px-4 py-3 text-right">
                      <DeleteButton
                        onDelete={deleteSkillCategoryAction.bind(null, c.slug)}
                        itemName={c.label}
                        blockedReason={
                          isDefault ? 'The default Uncategorized category cannot be deleted.' : null
                        }
                        confirmMessage={
                          !isDefault && skillCount > 0
                            ? `${skillCount} skill(s) in this category. Deleting will move them to Other (Uncategorized).`
                            : null
                        }
                      />
                    </td>
                  </Fragment>
                );
              })}
            </OrderableRows>
          )}
        </table>
      </AdminTableCard>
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
