import type { MetadataRoute } from 'next';

import { createStaticClient } from '@/lib/supabase/static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  // Static-route lastmod is derived from real content timestamps below.
  // Never `new Date()` here — a lastmod of "right now" on every response
  // trains crawlers to ignore the field entirely.
  const staticRoutes = (lastmod: {
    home?: Date;
    blog?: Date;
    projects?: Date;
    services?: Date;
    products?: Date;
  }): MetadataRoute.Sitemap => {
    const at = (d: Date | undefined) => (d ? { lastModified: d } : {});
    return [
      {
        url: `${siteUrl}/`,
        ...at(lastmod.home),
        changeFrequency: 'weekly',
        priority: 1,
      },
      {
        url: `${siteUrl}/blog`,
        ...at(lastmod.blog),
        changeFrequency: 'daily',
        priority: 0.8,
      },
      {
        url: `${siteUrl}/projects`,
        ...at(lastmod.projects),
        changeFrequency: 'weekly',
        priority: 0.7,
      },
      {
        url: `${siteUrl}/services`,
        ...at(lastmod.services),
        changeFrequency: 'weekly',
        priority: 0.7,
      },
      {
        url: `${siteUrl}/products`,
        ...at(lastmod.products),
        changeFrequency: 'weekly',
        priority: 0.7,
      },
      {
        url: `${siteUrl}/contact`,
        changeFrequency: 'monthly',
        priority: 0.5,
      },
      { url: `${siteUrl}/cv`, changeFrequency: 'monthly', priority: 0.6 },
    ];
  };

  /** Latest timestamp across rows, or undefined when there is nothing to report. */
  const newest = (
    rows: { updated_at?: string | null; stamp: string | null }[],
  ): Date | undefined => {
    let best = 0;
    for (const r of rows) {
      const t = Date.parse(r.updated_at ?? r.stamp ?? '');
      if (Number.isFinite(t) && t > best) best = t;
    }
    return best > 0 ? new Date(best) : undefined;
  };

  /** Spreadable lastModified — omitted entirely when no timestamp exists. */
  const modified = (updatedAt: string | null, stamp: string | null) => {
    const d = newest([{ updated_at: updatedAt, stamp }]);
    return d ? { lastModified: d } : {};
  };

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
        ...modified(p.updated_at, p.published_at),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })) ?? [];
    const projectRoutes: MetadataRoute.Sitemap =
      projects?.map((p) => ({
        url: `${siteUrl}/projects/${p.slug}`,
        ...modified(p.updated_at, p.created_at),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })) ?? [];
    const serviceRoutes: MetadataRoute.Sitemap =
      services?.map((s) => ({
        url: `${siteUrl}/services/${s.slug}`,
        ...modified(s.updated_at, s.created_at),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })) ?? [];
    const productRoutes: MetadataRoute.Sitemap =
      products?.map((p) => ({
        url: `${siteUrl}/products/${p.slug}`,
        ...modified(p.updated_at, p.created_at),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })) ?? [];

    const blogMod = newest(
      (posts ?? []).map((p) => ({ updated_at: p.updated_at, stamp: p.published_at })),
    );
    const projectsMod = newest(
      (projects ?? []).map((p) => ({ updated_at: p.updated_at, stamp: p.created_at })),
    );
    const servicesMod = newest(
      (services ?? []).map((s) => ({ updated_at: s.updated_at, stamp: s.created_at })),
    );
    const productsMod = newest(
      (products ?? []).map((p) => ({ updated_at: p.updated_at, stamp: p.created_at })),
    );
    const homeMod = [blogMod, projectsMod, servicesMod, productsMod]
      .filter((d): d is Date => d !== undefined)
      .sort((a, b) => b.getTime() - a.getTime())[0];

    return [
      ...staticRoutes({
        home: homeMod,
        blog: blogMod,
        projects: projectsMod,
        services: servicesMod,
        products: productsMod,
      }),
      ...postRoutes,
      ...projectRoutes,
      ...serviceRoutes,
      ...productRoutes,
    ];
  } catch {
    return staticRoutes({});
  }
}
