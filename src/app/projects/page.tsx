import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { getProjects } from '@/lib/data/projects';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Selected work — WordPress plugins, WooCommerce extensions, and full-stack builds.',
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  if (projects.length === 0) {
    return (
      <Container className="py-16">
        <div className="text-[13px] text-text-faint">Projects</div>
        <h1 className="mt-2 font-display text-[32px] text-text">Selected work</h1>
        <p className="mt-4 max-w-md text-text-muted">
          Projects will appear here once published from the admin dashboard.
        </p>
      </Container>
    );
  }

  return (
    <Container className="py-16">
      <div className="text-[13px] text-text-faint">Projects</div>
      <h1 className="mt-2 font-display text-[32px] text-text">Selected work</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/projects/${p.slug}`}
            className="group rounded-[10px] border border-border bg-bg-card overflow-hidden hover:border-text-faint transition-colors"
          >
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt="" loading="lazy" decoding="async" className="h-[160px] w-full object-cover" />
            ) : (
              <div className="h-[160px] w-full bg-gradient-to-br from-[rgba(255,255,255,0.06)] to-bg-raised" />
            )}
            <div className="p-5">
              <div className="font-display text-[16px] text-text">{p.title}</div>
              {p.short_description && (
                <div className="mt-1.5 line-clamp-2 text-[13.5px] text-text-muted">
                  {p.short_description}
                </div>
              )}
              {p.status && (
                <div className="mt-2 font-mono text-[11px] text-text-faint">{p.status}</div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </Container>
  );
}
