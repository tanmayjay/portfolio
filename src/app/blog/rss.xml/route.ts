import { createStaticClient } from '@/lib/supabase/static';

export const revalidate = 3600;

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const supabase = createStaticClient();
  const { data: posts } = await supabase
    .from('posts')
    .select('slug, title, excerpt, published_at, updated_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(20);

  const items =
    (posts ?? [])
      .map(
        (p) => `
  <item>
    <title><![CDATA[${p.title}]]></title>
    <link>${siteUrl}/blog/${p.slug}</link>
    <guid>${siteUrl}/blog/${p.slug}</guid>
    <description><![CDATA[${p.excerpt ?? ''}]]></description>
    <pubDate>${p.published_at ? new Date(p.published_at).toUTCString() : ''}</pubDate>
  </item>`,
      )
      .join('\n') ?? '';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>Tanmay Kirtania — Blog</title>
  <link>${siteUrl}/blog</link>
  <description>Notes from production</description>
  ${items}
</channel></rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  });
}
