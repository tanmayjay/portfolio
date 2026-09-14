import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { deletePostAction } from './actions';

export default async function PostsAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('posts').select('id, title, slug, status, updated_at').order('updated_at', { ascending: false });
  return (
    <div>
      <AdminPageHeader title="Posts" description="draft → published → archived" action={{ label: '+ New post', href: '/admin/posts/new' }} />
      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Title</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Status</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Updated</th>
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-[13px] text-text">{p.title}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3 font-mono text-xs text-text-faint">
                  {new Date(p.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/posts/${p.id}/edit`} className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text">Edit</Link>
                    <Link href={`/admin/posts/${p.id}/preview`} className="rounded-md px-2 py-1 text-xs text-text-faint transition-colors hover:bg-bg-raised hover:text-text">Preview</Link>
                    <form action={deletePostAction.bind(null, p.id)}>
                      <Button type="submit" variant="ghost" size="sm" className="h-6 px-2 text-xs text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300">Delete</Button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {(data ?? []).length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-faint">No posts yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
