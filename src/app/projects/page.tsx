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
        {projects.map((p) => {
          const pUrl = (p as unknown as { project_url?: string | null }).project_url?.trim();
          const via = (p as unknown as { associated_with?: string | null }).associated_with?.trim();
          const hasLinks = !!p.github_url?.trim() || !!p.live_url?.trim() || !!pUrl;
          return (
            <div
              key={p.id}
              className="group relative flex flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-about)_18%,var(--border))]"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-about) 7%, transparent), transparent 55%)',
                }}
              />
              <Link href={`/projects/${p.slug}`} className="relative block">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image_url}
                    alt={`${p.title} cover`}
                    loading="lazy"
                    decoding="async"
                    className="h-[160px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="h-[160px] w-full bg-gradient-to-br from-[rgba(255,255,255,0.06)] to-bg-raised" />
                )}
              </Link>
              <div className="relative flex flex-1 flex-col p-5">
                <Link href={`/projects/${p.slug}`} className="block">
                  <div className="font-display text-[16px] leading-tight text-text">{p.title}</div>
                </Link>
                {via && <div className="mt-1 font-mono text-[11px] text-text-faint">via {via}</div>}
                {p.short_description && (
                  <p className="mt-2 line-clamp-2 text-[13.5px] leading-6 text-text-muted">
                    {p.short_description}
                  </p>
                )}
                {p.status && (
                  <div className="mt-2 font-mono text-[11px] text-text-faint">{p.status}</div>
                )}
                {hasLinks && (
                  <div className="mt-auto flex flex-wrap gap-3 border-t border-border pt-4 text-[12px] font-mono">
                    {p.github_url?.trim() && (
                      <a
                        href={p.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-text-faint transition-colors hover:text-text"
                      >
                        GitHub <span aria-hidden>↗</span>
                      </a>
                    )}
                    {p.live_url?.trim() && (
                      <a
                        href={p.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-text-faint transition-colors hover:text-text"
                      >
                        Live <span aria-hidden>↗</span>
                      </a>
                    )}
                    {pUrl && (
                      <a
                        href={pUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-text-faint transition-colors hover:text-text"
                      >
                        Link <span aria-hidden>↗</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Container>
  );
}
