import { createStaticClient } from '@/lib/supabase/static';

export const revalidate = 3600;

function mdEscape(s: string | null | undefined): string {
  return (s ?? '').replace(/\r/g, '').trim();
}

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  let profile: Record<string, string | null> | null = null;
  let siteName = 'Tanmay Kirtania';
  let siteDescription: string | null = null;
  let posts: Array<{
    slug: string;
    title: string;
    excerpt: string | null;
    content: string | null;
    published_at: string | null;
  }> = [];
  let projects: Array<{
    slug: string;
    title: string;
    short_description: string | null;
    description: string | null;
  }> = [];

  try {
    const supabase = createStaticClient();
    const [siteRes, profileRes, postsRes, projectsRes, expRes, eduRes, skillsRes] =
      await Promise.all([
        supabase
          .from('site_settings')
          .select('site_name, site_description, default_seo_description')
          .limit(1)
          .maybeSingle(),
        supabase.from('profiles').select('*').limit(1).maybeSingle(),
        supabase
          .from('posts')
          .select('slug, title, excerpt, content, published_at')
          .eq('status', 'published')
          .order('published_at', { ascending: false }),
        supabase
          .from('projects')
          .select('slug, title, short_description, description')
          .order('display_order'),
        supabase
          .from('experiences')
          .select(
            'company, position, employment_type, location, start_date, end_date, is_current, summary, description',
          )
          .order('display_order'),
        supabase
          .from('education')
          .select('institution, degree, field, start_date, end_date, description')
          .order('display_order'),
        supabase.from('skills').select('name, category, is_featured').order('display_order'),
      ]);
    if (siteRes.data?.site_name) siteName = siteRes.data.site_name;
    siteDescription =
      siteRes.data?.site_description ?? siteRes.data?.default_seo_description ?? null;
    profile = profileRes.data as Record<string, string | null> | null;
    if (profile?.name) siteName = profile.name ?? siteName;
    posts = (postsRes.data ?? []) as typeof posts;
    projects = (projectsRes.data ?? []) as typeof projects;

    const lines: string[] = [];
    lines.push(`# ${siteName} — Full Corpus`);
    lines.push('');
    const nickname = (profile?.nickname as string | null)?.trim() || null;
    if (nickname)
      lines.push(`Preferred name: ${nickname} (full name: ${profile?.name ?? siteName})`);
    if (profile?.headline) lines.push(`Headline: ${mdEscape(profile.headline)}`);
    lines.push(`URL: ${siteUrl}`);
    lines.push(`Generated: ${new Date().toISOString()}`);
    lines.push('');

    if (profile?.bio) {
      lines.push('## About');
      lines.push('');
      lines.push(mdEscape(profile.bio));
      lines.push('');
    } else if (siteDescription) {
      lines.push('## About');
      lines.push('');
      lines.push(mdEscape(siteDescription));
      lines.push('');
    }

    if (expRes.data?.length) {
      lines.push('## Experience');
      lines.push('');
      for (const e of expRes.data) {
        lines.push(`### ${e.position} — ${e.company}`);
        lines.push(
          `${e.start_date} — ${e.is_current ? 'Present' : (e.end_date ?? '')} · ${e.employment_type ?? ''} ${e.location ?? ''}`.trim(),
        );
        if (e.summary) {
          lines.push('');
          lines.push(mdEscape(e.summary));
        }
        if (e.description) {
          lines.push('');
          lines.push(mdEscape(e.description));
        }
        lines.push('');
      }
    }

    if (eduRes.data?.length) {
      lines.push('## Education');
      lines.push('');
      for (const e of eduRes.data) {
        lines.push(
          `- ${e.institution} — ${e.degree}${e.field ? `, ${e.field}` : ''} (${e.start_date ?? ''} — ${e.end_date ?? ''})`,
        );
        if (e.description) lines.push(`  ${mdEscape(e.description)}`);
      }
      lines.push('');
    }

    if (skillsRes.data?.length) {
      lines.push('## Skills');
      lines.push('');
      const byCat = new Map<string, string[]>();
      for (const s of skillsRes.data) {
        const c = s.category ?? 'other';
        if (!byCat.has(c)) byCat.set(c, []);
        byCat.get(c)!.push(s.name + (s.is_featured ? ' ★' : ''));
      }
      for (const [cat, names] of byCat) {
        lines.push(`- ${cat}: ${names.join(', ')}`);
      }
      lines.push('');
    }

    if (projects.length) {
      lines.push('## Projects');
      lines.push('');
      for (const p of projects) {
        lines.push(`### [${p.title}](${siteUrl}/projects/${p.slug})`);
        lines.push(mdEscape(p.short_description ?? p.description ?? '').slice(0, 400));
        lines.push('');
      }
    }

    if (posts.length) {
      lines.push('## Blog');
      lines.push('');
      for (const p of posts) {
        lines.push(`### [${p.title}](${siteUrl}/blog/${p.slug})`);
        if (p.published_at) lines.push(`*${p.published_at}*`);
        if (p.excerpt) {
          lines.push('');
          lines.push(mdEscape(p.excerpt));
        }
        if (p.content) {
          lines.push('');
          lines.push(mdEscape(p.content).slice(0, 4000));
        }
        lines.push('');
        lines.push('---');
        lines.push('');
      }
    }

    lines.push(`## CV`);
    lines.push(`${siteUrl}/cv`);
    lines.push('');

    const body = lines.join('\n');
    return new Response(body, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        'X-Robots-Tag': 'all',
      },
    });
  } catch {
    return new Response(`# ${siteName}\n\nUnavailable — retry shortly.\n`, {
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
      status: 503,
    });
  }
}
