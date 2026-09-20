import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { buildTableHref, flatParams, parseTableParams, tableRange } from '@/lib/admin/table';
import type { Category } from '@/lib/data/categories';
import type { Tag } from '@/lib/data/tags';
import { AdminPageHeader } from '@/components/admin/page-header';
import { BulkToolbar } from '@/components/admin/bulk-toolbar';
import { TablePagination } from '@/components/admin/table-pagination';
import { AdminTableCard } from '@/components/admin/table-card';
import { SortTh } from '@/components/admin/table-sort-th';
import { QuickEditText } from '@/components/admin/quick-edit';
import { DeleteButton } from '@/components/admin/delete-button';

import {
  bulkCategoriesAction,
  bulkTagsAction,
  deleteCategoryAction,
  deleteTagAction,
  quickUpdateCategoryAction,
  quickUpdateTagAction,
  updateCategoryModalAction,
  updateTagModalAction,
} from './actions';
import { EditCategoryButton } from './edit-category-button';
import { EditTagButton } from './edit-tag-button';
import { NewCategoryButton } from './new-category-button';
import { NewTagButton } from './new-tag-button';

const BASE_PATH = '/admin/categories';
const ALLOWED_SORTS = ['name', 'slug', 'created_at'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function CategoriesAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const catParams = parseTableParams(
    sp,
    { defaultSort: 'name', defaultDir: 'asc', allowedSorts: ALLOWED_SORTS },
    'c_',
  );
  const tagParams = parseTableParams(
    sp,
    { defaultSort: 'name', defaultDir: 'asc', allowedSorts: ALLOWED_SORTS },
    't_',
  );
  const rawTab = Array.isArray(sp.tab) ? sp.tab[0] : sp.tab;
  const tab = rawTab === 'tags' ? 'tags' : 'categories';
  const showCats = tab === 'categories';
  const current = flatParams(sp);

  const supabase = await createClient();
  const catRange = tableRange(catParams.page, catParams.perPage);
  const tagRange = tableRange(tagParams.page, tagParams.perPage);
  // Counts for both tabs (cheap head queries); full rows for the active tab only.
  const [{ count: catTotal }, { count: tagTotal }] = await Promise.all([
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('tags').select('id', { count: 'exact', head: true }),
  ]);

  let categories: Category[] = [];
  let tags: Tag[] = [];
  if (showCats) {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order(catParams.sort, { ascending: catParams.dir === 'asc' })
      .range(catRange.from, catRange.to);
    categories = data ?? [];
  } else {
    const { data } = await supabase
      .from('tags')
      .select('*')
      .order(tagParams.sort, { ascending: tagParams.dir === 'asc' })
      .range(tagRange.from, tagRange.to);
    tags = data ?? [];
  }

  // Switching tabs resets that tab to page 1; other params are preserved.
  const catHref = buildTableHref(BASE_PATH, { ...current, tab: 'categories' }, { page: 1 }, 'c_');
  const tagHref = buildTableHref(BASE_PATH, { ...current, tab: 'tags' }, { page: 1 }, 't_');
  const tabCls = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
      active
        ? 'border-green bg-green !text-[#0d1a12]'
        : 'border-border text-text-faint hover:border-text-faint hover:text-text'
    }`;

  return (
    <div>
      <AdminPageHeader
        title={showCats ? 'Categories' : 'Tags'}
        description={showCats ? `${catTotal ?? 0} categories` : `${tagTotal ?? 0} tags`}
        actionNode={showCats ? <NewCategoryButton /> : <NewTagButton />}
      />
      <nav aria-label="Categories and tags" className="mt-4 flex flex-wrap gap-2">
        <Link
          href={catHref}
          scroll={false}
          aria-current={showCats ? 'page' : undefined}
          className={tabCls(showCats)}
        >
          Categories{' '}
          <span className={showCats ? 'opacity-70' : 'text-text-faint'}>· {catTotal ?? 0}</span>
        </Link>
        <Link
          href={tagHref}
          scroll={false}
          aria-current={showCats ? undefined : 'page'}
          className={tabCls(!showCats)}
        >
          Tags{' '}
          <span className={showCats ? 'text-text-faint' : 'opacity-70'}>· {tagTotal ?? 0}</span>
        </Link>
      </nav>
      <div className="mt-4">
        {showCats ? (
          <div>
            <BulkToolbar
              tableId="categories"
              action={bulkCategoriesAction}
              options={[{ value: 'delete', label: 'Delete' }]}
            />
            <AdminTableCard>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="w-8 px-4 py-2">
                      <input
                        type="checkbox"
                        data-bulk-select-all="categories"
                        aria-label="Select all categories"
                        className="h-3.5 w-3.5 accent-green"
                      />
                    </th>
                    <SortTh
                      label="Name"
                      column="name"
                      basePath={BASE_PATH}
                      sort={catParams.sort}
                      dir={catParams.dir}
                      current={current}
                      prefix="c_"
                    />
                    <SortTh
                      label="Slug"
                      column="slug"
                      basePath={BASE_PATH}
                      sort={catParams.sort}
                      dir={catParams.dir}
                      current={current}
                      prefix="c_"
                    />
                    <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
                  </tr>
                </thead>
                <tbody>
                  {(categories ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-faint">
                        No categories yet.
                      </td>
                    </tr>
                  ) : (
                    (categories ?? []).map((c) => (
                      <tr key={c.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            data-bulk-table="categories"
                            value={c.id}
                            aria-label={`Select ${c.name}`}
                            className="h-3.5 w-3.5 accent-green"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-text">
                          <QuickEditText
                            id={c.id}
                            field="name"
                            value={c.name}
                            save={quickUpdateCategoryAction}
                          />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-text-faint">
                          <QuickEditText
                            id={c.id}
                            field="slug"
                            value={c.slug}
                            save={quickUpdateCategoryAction}
                            mono
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <EditCategoryButton
                              category={c}
                              save={updateCategoryModalAction.bind(null, c.id)}
                            />
                            <DeleteButton
                              onDelete={deleteCategoryAction.bind(null, c.id)}
                              itemName={c.name}
                            />
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </AdminTableCard>
            <TablePagination
              basePath={BASE_PATH}
              page={catParams.page}
              perPage={catParams.perPage}
              total={catTotal ?? 0}
              current={current}
              prefix="c_"
            />
          </div>
        ) : (
          <div>
            <BulkToolbar
              tableId="tags"
              action={bulkTagsAction}
              options={[{ value: 'delete', label: 'Delete' }]}
            />
            <AdminTableCard>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="w-8 px-4 py-2">
                      <input
                        type="checkbox"
                        data-bulk-select-all="tags"
                        aria-label="Select all tags"
                        className="h-3.5 w-3.5 accent-green"
                      />
                    </th>
                    <SortTh
                      label="Name"
                      column="name"
                      basePath={BASE_PATH}
                      sort={tagParams.sort}
                      dir={tagParams.dir}
                      current={current}
                      prefix="t_"
                    />
                    <SortTh
                      label="Slug"
                      column="slug"
                      basePath={BASE_PATH}
                      sort={tagParams.sort}
                      dir={tagParams.dir}
                      current={current}
                      prefix="t_"
                    />
                    <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
                  </tr>
                </thead>
                <tbody>
                  {(tags ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-faint">
                        No tags yet.
                      </td>
                    </tr>
                  ) : (
                    (tags ?? []).map((t) => (
                      <tr key={t.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            data-bulk-table="tags"
                            value={t.id}
                            aria-label={`Select ${t.name}`}
                            className="h-3.5 w-3.5 accent-green"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-text">
                          <QuickEditText
                            id={t.id}
                            field="name"
                            value={t.name}
                            save={quickUpdateTagAction}
                          />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-text-faint">
                          <QuickEditText
                            id={t.id}
                            field="slug"
                            value={t.slug}
                            save={quickUpdateTagAction}
                            mono
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <EditTagButton tag={t} save={updateTagModalAction.bind(null, t.id)} />
                            <DeleteButton
                              onDelete={deleteTagAction.bind(null, t.id)}
                              itemName={t.name}
                            />
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </AdminTableCard>
            <TablePagination
              basePath={BASE_PATH}
              page={tagParams.page}
              perPage={tagParams.perPage}
              total={tagTotal ?? 0}
              current={current}
              prefix="t_"
            />
          </div>
        )}
      </div>
    </div>
  );
}
