import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Container } from '@/components/layout/container';
import { buttonClassName } from '@/components/ui/button';
import { getProductBySlug } from '@/lib/data/products';

export const revalidate = 60;

export async function generateStaticParams() {
  const { createStaticClient } = await import('@/lib/supabase/static');
  const supabase = createStaticClient();
  const { data } = await supabase.from('products').select('slug');
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { createStaticClient } = await import('@/lib/supabase/static');
  const supabase = createStaticClient();
  const { data: product } = await supabase
    .from('products')
    .select('title, slug, description, image_url')
    .eq('slug', slug)
    .maybeSingle();
  if (!product) return { title: 'Product not found' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const description = product.description?.slice(0, 160) ?? undefined;
  const images = product.image_url ? [product.image_url] : undefined;
  return {
    title: product.title,
    description,
    openGraph: {
      title: product.title,
      description,
      images,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.title,
      description,
      images,
    },
    alternates: { canonical: `${siteUrl}/products/${slug}` },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <Container className="py-16">
      <Link
        href="/products"
        className="text-sm text-text-muted transition-colors hover:text-text hover:underline"
      >
        ← All products
      </Link>
      <div className="mt-4 font-mono text-[11px] text-[var(--accent-products)]">
        {product.status.toUpperCase()}
      </div>
      <h1 className="mt-2 font-display text-[34px] text-text">{product.title}</h1>
      {product.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.image_url}
          alt={`${product.title} cover`}
          className="mt-8 max-h-[420px] w-full rounded-xl object-cover"
        />
      )}
      {product.description && (
        <p className="mt-3 max-w-[640px] whitespace-pre-wrap leading-7 text-text-muted">
          {product.description}
        </p>
      )}
      {product.cta_url && product.cta_label && (
        <Link
          href={product.cta_url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClassName({ variant: 'primary', className: 'mt-6' })}
        >
          {product.cta_label}
        </Link>
      )}
    </Container>
  );
}
