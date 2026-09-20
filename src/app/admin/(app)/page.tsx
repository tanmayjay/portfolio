import Link from 'next/link';

import { requireAdmin } from '@/lib/auth/require-admin';
import { createClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';
import {
  AnalyticsErrorCard,
  AnalyticsSetupHint,
  AnalyticsWidget,
} from '@/components/admin/analytics-widget';
import { DashboardGreeting } from '@/components/admin/dashboard-greeting';
import { fetchAnalyticsSummary, isVercelAnalyticsConfigured } from '@/lib/vercel-analytics';
import type { AnalyticsSummary } from '@/lib/vercel-analytics';

export default async function AdminDashboardPage() {
  const user = await requireAdmin();

  const supabase = await createClient();

  // Analytics is fetched in parallel with Supabase so it never blocks the rest
  // of the dashboard. Failures are isolated — the widget shows setup/error state.
  const analyticsConfigured = isVercelAnalyticsConfigured();
  let analyticsSummary: AnalyticsSummary | null = null;
  let analyticsError: string | null = null;

  const analyticsPromise = analyticsConfigured
    ? fetchAnalyticsSummary()
        .then((s) => {
          analyticsSummary = s;
        })
        .catch((err: unknown) => {
          analyticsError = err instanceof Error ? err.message : 'Failed to load analytics.';
        })
    : Promise.resolve();

  const [
    { count: publishedPosts },
    { count: draftPosts },
    { count: projects },
    { count: newMessages },
    { count: experiences },
    { count: skills },
    { data: recentPosts },
    { data: profile },
  ] = await Promise.all([
    supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('projects').select('id', { count: 'exact', head: true }),
    supabase
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new'),
    supabase.from('experiences').select('id', { count: 'exact', head: true }),
    supabase.from('skills').select('id', { count: 'exact', head: true }),
    supabase
      .from('posts')
      .select('id, title, status, updated_at')
      .order('updated_at', { ascending: false })
      .limit(5),
    supabase.from('profiles').select('display_name').limit(1).maybeSingle(),
  ]);

  // Ensure analytics has settled (already started above)
  await analyticsPromise;

  const greetName = profile?.display_name?.trim() || user.email || 'there';

  const stats = [
    {
      label: 'Published posts',
      value: publishedPosts ?? 0,
      href: '/admin/posts',
      hint: 'Live on the blog',
    },
    {
      label: 'Drafts',
      value: draftPosts ?? 0,
      href: '/admin/posts',
      hint: 'Waiting to ship',
    },
    {
      label: 'Projects',
      value: projects ?? 0,
      href: '/admin/projects',
      hint: 'Selected work',
    },
    {
      label: 'New messages',
      value: newMessages ?? 0,
      href: '/admin/messages',
      hint: 'Unread inbox',
    },
    {
      label: 'Experiences',
      value: experiences ?? 0,
      href: '/admin/experience',
      hint: 'Roles tracked',
    },
    {
      label: 'Skills',
      value: skills ?? 0,
      href: '/admin/skills',
      hint: 'Stack entries',
    },
  ];

  return (
    <div>
      <DashboardGreeting name={greetName} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-xl border border-border bg-bg-card px-5 py-5 transition-all hover:-translate-y-0.5 hover:border-text-faint hover:shadow-[0_16px_40px_-24px_rgba(0,0,0,0.8)]"
          >
            <div className="font-display text-[28px] leading-none text-text">{stat.value}</div>
            <div className="mt-2 text-[13px] font-medium text-text-muted group-hover:text-text">
              {stat.label}
            </div>
            <div className="mt-0.5 font-mono text-[10.5px] tracking-wide text-text-faint">
              {stat.hint}
            </div>
          </Link>
        ))}
      </div>

      {/* Vercel Analytics — only renders full data when configured + API succeeds */}
      <div className="mt-6">
        {!analyticsConfigured ? (
          <AnalyticsSetupHint />
        ) : analyticsError ? (
          <AnalyticsErrorCard message={analyticsError} />
        ) : analyticsSummary ? (
          <AnalyticsWidget summary={analyticsSummary} />
        ) : (
          <AnalyticsSetupHint />
        )}
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-bg-card">
        <div className="flex items-center border-b border-border px-5 py-4">
          <h2 className="font-display text-[14.5px] text-text">Recently updated</h2>
          <Link
            href="/admin/posts"
            className="ml-auto text-[12px] text-text-faint transition-colors hover:text-text"
          >
            View all →
          </Link>
        </div>
        {recentPosts && recentPosts.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-2.5 text-left font-mono text-[10.5px] font-normal uppercase tracking-[0.08em] text-text-faint">
                  Item
                </th>
                <th className="px-5 py-2.5 text-left font-mono text-[10.5px] font-normal uppercase tracking-[0.08em] text-text-faint">
                  Status
                </th>
                <th className="px-5 py-2.5 text-left font-mono text-[10.5px] font-normal uppercase tracking-[0.08em] text-text-faint">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody>
              {recentPosts.map((post) => (
                <tr
                  key={post.id}
                  className="border-b border-border transition-colors last:border-0 hover:bg-bg-raised/60"
                >
                  <td className="px-5 py-3 text-[13px] text-text-dim">{post.title}</td>
                  <td className="px-5 py-3">
                    <Badge
                      className={
                        post.status === 'published'
                          ? 'bg-[rgba(62,207,118,0.12)] text-green border-transparent'
                          : 'bg-[rgba(224,164,88,0.14)] text-[#e0a458] border-transparent'
                      }
                    >
                      {post.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-[13px] text-text-faint">
                    {new Date(post.updated_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-5 py-10 text-center">
            <div className="font-display text-[15px] text-text">No posts yet</div>
            <p className="mt-1 text-[13px] text-text-faint">
              Write your first post to see it here.
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <Link
          href="/admin/posts/new"
          // !text-green-ink overrides globals.css `a { color: inherit }` — without ! the anchor inherits white
          className="inline-flex items-center justify-center rounded-full bg-green px-4 py-2 text-[13px] font-semibold leading-none !text-[#0d1a12] transition-colors hover:bg-[#35b567] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green"
        >
          + New post
        </Link>
        <Link
          href="/admin/experience"
          className="inline-flex items-center justify-center rounded-full border border-border bg-transparent px-4 py-2 text-[13px] font-medium leading-none text-text-faint transition-colors hover:border-text-faint hover:bg-bg-raised hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green"
        >
          Manage experience →
        </Link>
      </div>
    </div>
  );
}
