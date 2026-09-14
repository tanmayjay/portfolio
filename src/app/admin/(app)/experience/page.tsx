import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';

import { deleteExperienceAction } from './actions';

export default async function ExperienceListPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from('experiences')
    .select('*')
    .order('display_order', { ascending: true })
    .order('start_date', { ascending: false });

  const experiences = data ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Experience"
        description={`${experiences.length} ${experiences.length === 1 ? 'entry' : 'entries'}`}
        action={{ label: '+ New experience', href: '/admin/experience/new' }}
      />

      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Role
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Company
              </th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">
                Period
              </th>
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {experiences.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-text-faint">
                  No experiences yet.
                </td>
              </tr>
            ) : (
              experiences.map((exp) => (
                <tr key={exp.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-[13px] text-text">
                    {exp.position}
                    {exp.is_current && (
                      <span className="ml-2 rounded-full bg-[rgba(62,207,118,0.12)] px-1.5 py-0.5 font-mono text-[10px] text-green">
                        current
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-text-muted">{exp.company}</td>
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
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[12px] text-red-400 hover:text-red-300"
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
