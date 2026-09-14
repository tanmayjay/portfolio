import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';

import { deleteServiceAction } from './actions';

export default async function ServicesAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from('services')
    .select('id, title, slug, is_visible, is_featured, display_order')
    .order('display_order')
    .order('created_at', { ascending: false });

  return (
    <div>
      <AdminPageHeader
        title="Services"
        description={`${data?.length ?? 0} services`}
        action={{ label: '+ New service', href: '/admin/services/new' }}
      />
      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Title
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Slug
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Visible
              </th>
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-faint">
                  No services yet.
                </td>
              </tr>
            ) : (
              (data ?? []).map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-sm text-text">{s.title}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-faint">{s.slug}</td>
                  <td className="px-4 py-3 text-xs">
                    {s.is_visible ? (
                      <span className="text-green">yes</span>
                    ) : (
                      <span className="text-text-faint">no</span>
                    )}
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
  );
}
