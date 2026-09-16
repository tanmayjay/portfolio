import type { Metadata } from 'next';

import { Container } from '@/components/layout/container';
import { EditorCard } from '@/components/public/editor-card';
import { getProducts } from '@/lib/data/products';
import { resolveCardFilename } from '@/lib/card-filename';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Products',
  description: 'Products and internal tools.',
};

export default async function ProductsPage() {
  const products = await getProducts();

  if (products.length === 0) {
    return (
      <Container className="py-16">
        <div className="text-[13px] text-text-faint">Products</div>
        <h1 className="mt-2 font-display text-[32px] text-text">What I&apos;ve shipped</h1>
        <p className="mt-4 max-w-md text-text-muted">Products will appear here once published.</p>
      </Container>
    );
  }

  return (
    <Container className="py-16">
      <div className="text-[13px] text-[var(--accent-products)]">Products</div>
      <h1 className="mt-2 font-display text-[32px] text-text">What I&apos;ve shipped</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <EditorCard
            key={p.id}
            filename={resolveCardFilename(p.card_filename, p.slug)}
            title={p.title}
            href={`/products/${p.slug}`}
            description={p.description}
            descriptionLines={2}
            imageUrl={p.image_url}
            artSeed={p.slug}
            accentVar="var(--accent-products)"
            showImage={p.show_image}
            meta={
              <div className="mt-1.5 font-mono text-[10.5px] text-[var(--accent-products)]">
                {p.status.toUpperCase()}
              </div>
            }
          />
        ))}
      </div>
    </Container>
  );
}
