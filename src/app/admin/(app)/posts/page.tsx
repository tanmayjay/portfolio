import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { AdminPageHeader } from '@/components/admin/page-header';
import { Badge } from '@/components/ui/badge';

export default async function PostsAdminPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from('posts').select('id, title, slug, status, updated_at').order('updated_at', { ascending: false });
  return (
    <div>
      <AdminPageHeader title="Posts" description="draft → published → archived" action={{ label: '+ New post', href: '/admin/posts' }} />
      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Title</th>
              <th className="px-4 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Status</th>
              <th className="px-4 py-2 text-right font-mono text-[10.5px] font-normal text-text-faint" />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-[13px] text-text">{p.title}</td>
                <td className="px-4 py-3"><Badge>{p.status}</Badge></td>
                <td className="px-4 py-3 text-right"><Link href={`/admin/posts/${p.id}`} className="text-xs text-text-faint hover:text-text">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
