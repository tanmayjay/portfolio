import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';

export default async function AdminDashboardPage() {
  await requireAdmin();

  const supabase = await createClient();
  const [
    { count: publishedPosts },
    { count: draftPosts },
    { count: projects },
    { count: newMessages },
    { count: experiences },
    { count: skills },
    { data: recentPosts },
  ] = await Promise.all([
    supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('projects').select('id', { count: 'exact', head: true }),
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('experiences').select('id', { count: 'exact', head: true }),
    supabase.from('skills').select('id', { count: 'exact', head: true }),
    supabase.from('posts').select('id, title, status, updated_at').order('updated_at', { ascending: false }).limit(5),
  ]);

  const stats = [
    { label: 'Published posts', value: publishedPosts ?? 0, href: '/admin/posts' },
    { label: 'Drafts', value: draftPosts ?? 0, href: '/admin/posts' },
    { label: 'Projects', value: projects ?? 0, href: '/admin/projects' },
    { label: 'New messages', value: newMessages ?? 0, href: '/admin/messages' },
    { label: 'Experiences', value: experiences ?? 0, href: '/admin/experience' },
    { label: 'Skills', value: skills ?? 0, href: '/admin/skills' },
  ];

  return (
    <div>
      <h1 className="font-display text-[22px] text-text">Dashboard</h1>
      <p className="mt-1 text-[13.5px] text-text-muted">Overview of your portfolio content.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-[10px] border border-border bg-bg-card px-5 py-4 hover:border-text-faint transition-colors"
          >
            <div className="font-display text-[26px] text-text">{stat.value}</div>
            <div className="mt-1 text-[12px] text-text-faint">{stat.label}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-[10px] border border-border bg-bg-card overflow-hidden">
        <div className="flex items-center border-b border-border px-5 py-4">
          <h2 className="font-display text-[14.5px] text-text">Recently updated</h2>
          <Link href="/admin/posts" className="ml-auto text-[12px] text-text-faint hover:text-text">
            View all →
          </Link>
        </div>
        {recentPosts && recentPosts.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Item</th>
                <th className="px-5 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Status</th>
                <th className="px-5 py-2 text-left font-mono text-[10.5px] font-normal text-text-faint">Updated</th>
              </tr>
            </thead>
            <tbody>
              {recentPosts.map((post) => (
                <tr key={post.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3 text-[13px] text-text-dim">{post.title}</td>
                  <td className="px-5 py-3">
                    <Badge className={post.status === 'published' ? 'bg-[rgba(62,207,118,0.12)] text-green border-transparent' : 'bg-[rgba(224,164,88,0.14)] text-[#e0a458] border-transparent'}>
                      {post.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-[13px] text-text-faint">
                    {new Date(post.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-5 py-8 text-center text-[13px] text-text-faint">No posts yet.</div>
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <Link href="/admin/posts" className="text-[13px] text-green hover:underline">
          + New post
        </Link>
        <span className="text-text-faint">·</span>
        <Link href="/admin/experience" className="text-[13px] text-text-faint hover:text-text">
          Manage experience
        </Link>
      </div>
    </div>
  );
}
