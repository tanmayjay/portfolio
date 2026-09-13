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
            className="rounded-[10px] border border-border bg-bg-card p-6"
            style={{ borderTop: '2px solid var(--accent-services)' }}
          >
            <h2 className="font-display text-[16.5px] text-text">{s.title}</h2>
            {s.description && <p className="mt-2 text-[13.5px] leading-6 text-text-muted">{s.description}</p>}
            {s.cta_url && s.cta_label && (
              <Link href={s.cta_url} className="mt-4 inline-flex text-[13px] text-[var(--accent-services)] hover:underline">
                {s.cta_label} →
              </Link>
            )}
          </div>
        ))}
      </div>
    </Container>
  );
}
