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
          <Link
            key={s.id}
            href={`/services/${s.slug}`}
            className="group overflow-hidden rounded-[10px] border border-border bg-bg-card transition-colors hover:border-text-faint"
            style={{ borderTop: '2px solid var(--accent-services)' }}
          >
            {s.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.image_url}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-[160px] w-full object-cover"
              />
            ) : (
              <div className="h-[160px] w-full bg-gradient-to-br from-[rgba(108,142,224,0.18)] to-bg-raised" />
            )}
            <div className="p-6">
              <h2 className="font-display text-[16.5px] text-text group-hover:text-white transition-colors">
                {s.title}
              </h2>
              {s.description && (
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-[13.5px] leading-6 text-text-muted">
                  {s.description}
                </p>
              )}
              <span className="mt-4 inline-flex text-[13px] text-[var(--accent-services)] group-hover:underline">
                View details →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
