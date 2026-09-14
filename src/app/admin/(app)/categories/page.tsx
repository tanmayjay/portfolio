import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';

import { deleteCategoryAction, deleteTagAction } from './actions';

export default async function CategoriesAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: categories }, { data: tags }] = await Promise.all([
    supabase.from('categories').select('id, name, slug, description').order('name'),
    supabase.from('tags').select('id, name, slug').order('name'),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <AdminPageHeader
          title="Categories"
          description={`${categories?.length ?? 0} categories`}
          action={{ label: '+ New category', href: '/admin/categories/new' }}
        />
        <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                  Name
                </th>
                <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                  Slug
                </th>
                <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
              </tr>
            </thead>
            <tbody>
              {(categories ?? []).length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-sm text-text-faint">
                    No categories yet.
                  </td>
                </tr>
              ) : (
                (categories ?? []).map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 text-sm text-text">{c.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-text-faint">{c.slug}</td>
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
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs text-red-400 hover:text-red-300"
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
      </div>

      <div>
        <AdminPageHeader
          title="Tags"
          description={`${tags?.length ?? 0} tags`}
          action={{ label: '+ New tag', href: '/admin/tags/new' }}
        />
        <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                  Name
                </th>
                <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                  Slug
                </th>
                <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
              </tr>
            </thead>
            <tbody>
              {(tags ?? []).length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-sm text-text-faint">
                    No tags yet.
                  </td>
                </tr>
              ) : (
                (tags ?? []).map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 text-sm text-text">{t.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-text-faint">{t.slug}</td>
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
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs text-red-400 hover:text-red-300"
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
      </div>
    </div>
  );
}
