import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { getServices } from '@/lib/data/services';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Services',
  description: 'How I can help — architecture review, systems consulting, technical advising.',
};

export default async function ServicesPage() {
  const services = await getServices();

  if (services.length === 0) {
    return (
      <Container className="py-16">
        <div className="text-[13px] text-[var(--accent-services)]">Services</div>
        <h1 className="mt-2 font-display text-[32px] text-text">Services</h1>
        <p className="mt-4 max-w-md text-text-muted">Services will appear here once published.</p>
      </Container>
    );
  }

  return (
    <Container className="py-16">
      <div className="text-[13px] text-[var(--accent-services)]">Services</div>
      <h1 className="mt-2 font-display text-[32px] text-text">How I can help</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div
            key={s.id}
            className="group relative flex flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-services)_18%,var(--border))]"
            style={{ borderTop: '2px solid var(--accent-services)' }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-services) 7%, transparent), transparent 55%)',
              }}
            />
            <Link href={`/services/${s.slug}`} className="relative block">
              {s.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.image_url}
                  alt={`${s.title} cover`}
                  loading="lazy"
                  decoding="async"
                  className="h-[160px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="h-[160px] w-full bg-gradient-to-br from-[rgba(108,142,224,0.18)] to-bg-raised" />
              )}
            </Link>
            <div className="relative flex flex-1 flex-col p-6">
              <Link href={`/services/${s.slug}`} className="block">
                <h2 className="font-display text-[16.5px] leading-tight text-text">{s.title}</h2>
              </Link>
              {s.description && (
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-[13.5px] leading-6 text-text-muted">
                  {s.description}
                </p>
              )}
              <div className="mt-auto border-t border-border pt-4">
                <Link
                  href={`/services/${s.slug}`}
                  className="inline-flex items-center gap-1 text-[13px] text-[var(--accent-services)] transition-colors hover:underline"
                >
                  View details
                  <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
