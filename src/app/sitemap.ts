import type { MetadataRoute } from 'next';

import { createStaticClient } from '@/lib/supabase/static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/blog`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    {
      url: `${siteUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    { url: `${siteUrl}/cv`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
  ];

  try {
    const supabase = createStaticClient();
    const { data: posts } = await supabase
      .from('posts')
      .select('slug, updated_at, published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    const postRoutes: MetadataRoute.Sitemap =
      posts?.map((p) => ({
        url: `${siteUrl}/blog/${p.slug}`,
        lastModified: new Date(p.updated_at ?? p.published_at ?? new Date().toISOString()),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })) ?? [];

    return [...staticRoutes, ...postRoutes];
  } catch {
    return staticRoutes;
  }
}
