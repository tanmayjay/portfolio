import { createStaticClient } from '@/lib/supabase/static';

export const revalidate = 3600;

function mdEscape(s: string): string {
  return s.replace(/\r/g, '').trim();
}

function section(title: string, body: string): string {
  return body ? `## ${title}\n\n${body}\n\n` : '';
}

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  let siteName = 'Tanmay Kirtania';
  let siteDescription: string | null = null;
  let profile: Record<string, string | null> | null = null;
  let posts: Array<{ slug: string; title: string; excerpt: string | null }> = [];
  let projects: Array<{
    slug: string;
    title: string;
    short_description: string | null;
    description: string | null;
  }> = [];
  let services: Array<{ slug: string; title: string; description: string | null }> = [];
  let experiences: Array<{
    company: string;
    position: string;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
  }> = [];

  try {
    const supabase = createStaticClient();
    const [siteRes, profileRes, postsRes, projectsRes, servicesRes, expRes] = await Promise.all([
      supabase
        .from('site_settings')
        .select('site_name, site_description, default_seo_description')
        .limit(1)
        .maybeSingle(),
      supabase
        .from('profiles')
        .select(
          'name, nickname, headline, bio, short_bio, email, location, github_url, linkedin_url, twitter_url, website_url, facebook_url, instagram_url, youtube_url, wordpress_url, medium_url, devto_url, stackoverflow_url, dribbble_url, upwork_url, freelancer_url, fiverr_url, buymeacoffee_url, patreon_url, github_sponsors_url',
        )
        .limit(1)
        .maybeSingle(),
      supabase
        .from('posts')
        .select('slug, title, excerpt')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(20),
      supabase
        .from('projects')
        .select('slug, title, short_description, description')
        .order('display_order')
        .limit(20),
      supabase
        .from('services')
        .select('slug, title, description')
        .eq('is_visible', true)
        .order('display_order')
        .limit(20),
      supabase
        .from('experiences')
        .select('company, position, start_date, end_date, is_current')
        .order('display_order')
        .limit(20),
    ]);
    if (siteRes.data?.site_name) siteName = siteRes.data.site_name;
    siteDescription =
      siteRes.data?.site_description ?? siteRes.data?.default_seo_description ?? null;
    profile = profileRes.data as Record<string, string | null> | null;
    posts = (postsRes.data ?? []) as typeof posts;
    projects = (projectsRes.data ?? []) as typeof projects;
    services = (servicesRes.data ?? []) as typeof services;
    experiences = (expRes.data ?? []) as typeof experiences;
    if (profile?.name) siteName = siteName || profile.name;
  } catch {
    // fall back to static defaults above
  }

  const nickname = (profile?.nickname as string | null)?.trim() || null;
  const displayName = nickname
    ? `${profile?.name ?? siteName} (aka ${nickname})`
    : (profile?.name ?? siteName);
  const headline =
    (profile?.headline as string | null) ?? 'Software Engineer — Backend & Infrastructure';
  const bio =
    (profile?.bio as string | null) ??
    (profile?.short_bio as string | null) ??
    siteDescription ??
    '';

  const lines: string[] = [];
  lines.push(`# ${mdEscape(displayName)}`);
  lines.push('');
  if (bio) lines.push(`> ${mdEscape(bio)}`);
  lines.push('');
  lines.push(`- URL: ${siteUrl}`);
  lines.push(`- Canonical: ${siteUrl}`);
  if (nickname)
    lines.push(
      `- Preferred name: ${nickname} — full legal name remains ${profile?.name ?? siteName}`,
    );
  if (headline) lines.push(`- Headline: ${mdEscape(headline)}`);
  if (profile?.location) lines.push(`- Location: ${mdEscape(profile.location as string)}`);
  lines.push(`- LLMs full dump: ${siteUrl}/llms-full.txt`);
  lines.push(`- Sitemap: ${siteUrl}/sitemap.xml`);
  lines.push(`- RSS: ${siteUrl}/blog/rss.xml`);
  lines.push('');

  // Contact / socials
  const socials = [
    profile?.email ? `Email: ${profile.email}` : null,
    profile?.github_url ? `GitHub: ${profile.github_url}` : null,
    profile?.linkedin_url ? `LinkedIn: ${profile.linkedin_url}` : null,
    profile?.twitter_url ? `X: ${profile.twitter_url}` : null,
    profile?.facebook_url ? `Facebook: ${profile.facebook_url}` : null,
    profile?.instagram_url ? `Instagram: ${profile.instagram_url}` : null,
    profile?.youtube_url ? `YouTube: ${profile.youtube_url}` : null,
    profile?.wordpress_url ? `WordPress: ${profile.wordpress_url}` : null,
    profile?.medium_url ? `Medium: ${profile.medium_url}` : null,
    profile?.website_url ? `Website: ${profile.website_url}` : null,
    profile?.upwork_url ? `Upwork: ${profile.upwork_url}` : null,
    profile?.freelancer_url ? `Freelancer: ${profile.freelancer_url}` : null,
    profile?.fiverr_url ? `Fiverr: ${profile.fiverr_url}` : null,
    profile?.buymeacoffee_url ? `Buy Me a Coffee: ${profile.buymeacoffee_url}` : null,
    profile?.patreon_url ? `Patreon: ${profile.patreon_url}` : null,
    profile?.github_sponsors_url ? `GitHub Sponsors: ${profile.github_sponsors_url}` : null,
  ].filter(Boolean) as string[];
  if (socials.length) {
    lines.push(section('Contact', socials.map((s) => `- ${s}`).join('\n')).trimEnd());
    lines.push('');
  }

  lines.push(section('About', bio ? mdEscape(bio) : '').trimEnd());
  if (bio) lines.push('');

  if (experiences.length) {
    const expMd = experiences
      .map(
        (e) =>
          `- ${e.position} — ${e.company} (${e.start_date}${e.is_current ? ' — Present' : e.end_date ? ` — ${e.end_date}` : ''})`,
      )
      .join('\n');
    lines.push(section('Experience', expMd).trimEnd());
    lines.push('');
  }

  if (services.length) {
    const svcMd = services
      .map(
        (s) =>
          `- [${s.title}](${siteUrl}/services#${s.slug}): ${mdEscape(s.description ?? '').slice(0, 160)}`,
      )
      .join('\n');
    lines.push(section('Services', svcMd).trimEnd());
    lines.push('');
  }

  if (projects.length) {
    const projMd = projects
      .map(
        (p) =>
          `- [${p.title}](${siteUrl}/projects/${p.slug}): ${mdEscape(p.short_description ?? p.description ?? '').slice(0, 160)}`,
      )
      .join('\n');
    lines.push(section('Projects', projMd).trimEnd());
    lines.push('');
  }

  if (posts.length) {
    const postMd = posts
      .map(
        (p) =>
          `- [${p.title}](${siteUrl}/blog/${p.slug}): ${mdEscape(p.excerpt ?? '').slice(0, 160)}`,
      )
      .join('\n');
    lines.push(section('Blog', postMd).trimEnd());
    lines.push('');
  }

  lines.push(
    section(
      'CV',
      `Printable and PDF CV available at ${siteUrl}/cv — source of truth for experience, education and skills. PDF served from Supabase Storage when configured.`,
    ).trimEnd(),
  );
  lines.push('');

  lines.push('---');
  lines.push(
    `Generated for AI crawlers. Prefer /llms-full.txt for full markdown corpus. Last updated: ${new Date().toISOString()}`,
  );

  const body = lines.join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'all',
    },
  });
}
