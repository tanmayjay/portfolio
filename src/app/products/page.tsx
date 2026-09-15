import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { getProducts } from '@/lib/data/products';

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
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="rounded-[10px] border border-border bg-bg-card overflow-hidden hover:border-text-faint transition-colors"
          >
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.image_url}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-[160px] w-full object-cover"
              />
            ) : (
              <div className="h-[160px] w-full bg-gradient-to-br from-[rgba(201,127,209,0.18)] to-bg-raised" />
            )}
            <div className="p-5">
              <div className="font-mono text-[10.5px] text-[var(--accent-products)]">
                {p.status.toUpperCase()}
              </div>
              <div className="mt-1 font-display text-[16px] text-text">{p.title}</div>
              {p.description && (
                <div className="mt-1.5 line-clamp-2 text-[13.5px] text-text-muted">
                  {p.description}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
