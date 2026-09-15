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
    {
      url: `${siteUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    { url: `${siteUrl}/cv`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
  ];

  try {
    const supabase = createStaticClient();
    const [{ data: posts }, { data: projects }, { data: services }, { data: products }] =
      await Promise.all([
        supabase
          .from('posts')
          .select('slug, updated_at, published_at')
          .eq('status', 'published')
          .order('published_at', { ascending: false }),
        supabase.from('projects').select('slug, updated_at, created_at'),
        supabase.from('services').select('slug, updated_at, created_at').eq('is_visible', true),
        supabase.from('products').select('slug, updated_at, created_at'),
      ]);

    const postRoutes: MetadataRoute.Sitemap =
      posts?.map((p) => ({
        url: `${siteUrl}/blog/${p.slug}`,
        lastModified: new Date(p.updated_at ?? p.published_at ?? new Date().toISOString()),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })) ?? [];
    const projectRoutes: MetadataRoute.Sitemap =
      projects?.map((p) => ({
        url: `${siteUrl}/projects/${p.slug}`,
        lastModified: new Date(p.updated_at ?? p.created_at ?? new Date().toISOString()),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })) ?? [];
    const serviceRoutes: MetadataRoute.Sitemap =
      services?.map((s) => ({
        url: `${siteUrl}/services/${s.slug}`,
        lastModified: new Date(s.updated_at ?? s.created_at ?? new Date().toISOString()),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })) ?? [];
    const productRoutes: MetadataRoute.Sitemap =
      products?.map((p) => ({
        url: `${siteUrl}/products/${p.slug}`,
        lastModified: new Date(p.updated_at ?? p.created_at ?? new Date().toISOString()),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })) ?? [];

    return [...staticRoutes, ...postRoutes, ...projectRoutes, ...serviceRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
