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
  bulkCategoriesAction,
  bulkTagsAction,
  deleteCategoryAction,
  deleteTagAction,
  quickUpdateCategoryAction,
  quickUpdateTagAction,
} from './actions';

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
  const current = flatParams(sp);

  const supabase = await createClient();
  const catRange = tableRange(catParams.page, catParams.perPage);
  const tagRange = tableRange(tagParams.page, tagParams.perPage);
  const [{ data: categories, count: catTotal }, { data: tags, count: tagTotal }] =
    await Promise.all([
      supabase
        .from('categories')
        .select('id, name, slug, description', { count: 'exact' })
        .order(catParams.sort, { ascending: catParams.dir === 'asc' })
        .range(catRange.from, catRange.to),
      supabase
        .from('tags')
        .select('id, name, slug', { count: 'exact' })
        .order(tagParams.sort, { ascending: tagParams.dir === 'asc' })
        .range(tagRange.from, tagRange.to),
    ]);

  return (
    <div className="space-y-10">
      <div>
        <AdminPageHeader
          title="Categories"
          description={`${catTotal ?? 0} categories`}
          action={{ label: '+ New category', href: '/admin/categories/new' }}
        />
        <BulkToolbar
          tableId="categories"
          action={bulkCategoriesAction}
          options={[{ value: 'delete', label: 'Delete' }]}
        />
        <div className="mt-4 overflow-hidden rounded-[10px] border border-border bg-bg-card">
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
                        <Link
                          href={`/admin/categories/${c.id}/edit`}
                          className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                        >
                          Edit
                        </Link>
                        <form action={deleteCategoryAction.bind(null, c.id)}>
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
          page={catParams.page}
          perPage={catParams.perPage}
          total={catTotal ?? 0}
          current={current}
          prefix="c_"
        />
      </div>

      <div>
        <AdminPageHeader
          title="Tags"
          description={`${tagTotal ?? 0} tags`}
          action={{ label: '+ New tag', href: '/admin/tags/new' }}
        />
        <BulkToolbar
          tableId="tags"
          action={bulkTagsAction}
          options={[{ value: 'delete', label: 'Delete' }]}
        />
        <div className="mt-4 overflow-hidden rounded-[10px] border border-border bg-bg-card">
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
                        <Link
                          href={`/admin/tags/${t.id}/edit`}
                          className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                        >
                          Edit
                        </Link>
                        <form action={deleteTagAction.bind(null, t.id)}>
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
          page={tagParams.page}
          perPage={tagParams.perPage}
          total={tagTotal ?? 0}
          current={current}
          prefix="t_"
        />
      </div>
    </div>
  );
}
