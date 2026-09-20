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
import { QuickEditSelect, QuickEditText } from '@/components/admin/quick-edit';
import { DeleteButton } from '@/components/admin/delete-button';

import { OrderableRows } from '@/components/admin/orderable-rows';

import {
  bulkProductsAction,
  deleteProductAction,
  quickUpdateProductAction,
  reorderProductsAction,
} from './actions';

const BASE_PATH = '/admin/products';
const TABLE_ID = 'products';
const ALLOWED_SORTS = ['title', 'slug', 'status', 'display_order', 'created_at'] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ProductsAdminPage({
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
  const [{ data, count }, { data: allProducts }] = await Promise.all([
    supabase
      .from('products')
      .select('id, title, slug, status, is_featured, display_order', { count: 'exact' })
      .order(params.sort, { ascending: params.dir === 'asc' })
      .range(from, to),
    // Full id order — drag-and-drop persists global positions,
    // not just the current page.
    supabase.from('products').select('id').order('display_order'),
  ]);
  const total = count ?? 0;

  return (
    <div>
      <AdminPageHeader
        title="Products"
        description="status: beta | live | sunset"
        action={{ label: '+ New product', href: '/admin/products/new' }}
      />
      <BulkToolbar
        tableId={TABLE_ID}
        action={bulkProductsAction}
        options={[
          { value: 'delete', label: 'Delete' },
          { value: 'beta', label: 'Set beta' },
          { value: 'live', label: 'Set live' },
          { value: 'sunset', label: 'Set sunset' },
          { value: 'featured', label: 'Set featured' },
          { value: 'unfeatured', label: 'Unset featured' },
        ]}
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
                  aria-label="Select all products"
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
                label="Slug"
                column="slug"
                basePath={BASE_PATH}
                sort={params.sort}
                dir={params.dir}
                current={current}
              />
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          {(data ?? []).length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-text-faint">
                  No products yet.
                </td>
              </tr>
            </tbody>
          ) : (
            <OrderableRows
              visibleIds={(data ?? []).map((p) => p.id)}
              allIds={(allProducts ?? []).map((p) => p.id)}
              labels={Object.fromEntries((data ?? []).map((p) => [p.id, p.title]))}
              onReorder={reorderProductsAction}
            >
              {(data ?? []).map((p) => (
                <Fragment key={p.id}>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      data-bulk-table={TABLE_ID}
                      value={p.id}
                      aria-label={`Select ${p.title}`}
                      className="h-3.5 w-3.5 accent-green"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-text">
                    <QuickEditText
                      id={p.id}
                      field="title"
                      value={p.title}
                      save={quickUpdateProductAction}
                    />
                  </td>
                  <td className="px-4 py-3 text-sm text-text">
                    <QuickEditSelect
                      id={p.id}
                      field="status"
                      value={p.status}
                      options={[
                        { value: 'beta', label: 'beta' },
                        { value: 'live', label: 'live' },
                        { value: 'sunset', label: 'sunset' },
                      ]}
                      save={quickUpdateProductAction}
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-faint">
                    <QuickEditText
                      id={p.id}
                      field="slug"
                      value={p.slug}
                      save={quickUpdateProductAction}
                      mono
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text"
                      >
                        Edit
                      </Link>
                      <DeleteButton
                        onDelete={deleteProductAction.bind(null, p.id)}
                        itemName={p.title}
                      />
                    </div>
                  </td>
                </Fragment>
              ))}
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
