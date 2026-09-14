import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';

import { deleteEducationAction } from './actions';

export default async function EducationAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from('education')
    .select('id, institution, degree, start_date, end_date, display_order')
    .order('display_order')
    .order('start_date', { ascending: false });

  return (
    <div>
      <AdminPageHeader
        title="Education"
        description={`${data?.length ?? 0} records`}
        action={{ label: '+ New education', href: '/admin/education/new' }}
      />
      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Institution
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Degree
              </th>
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-sm text-text-faint">
                  No education yet.
                </td>
              </tr>
            ) : (
              (data ?? []).map((e) => (
                <tr key={e.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-sm text-text">{e.institution}</td>
                  <td className="px-4 py-3 text-sm text-text-muted">{e.degree}</td>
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
