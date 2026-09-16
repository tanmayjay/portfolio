import type { Metadata } from 'next';

import { Container } from '@/components/layout/container';
import { EditorCard } from '@/components/public/editor-card';
import { getProjects } from '@/lib/data/projects';
import { getSkillsForEntities } from '@/lib/data/entity-skills';
import { resolveCardFilename } from '@/lib/card-filename';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Selected work — WordPress plugins, WooCommerce extensions, and full-stack builds.',
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  const skillsById = await getSkillsForEntities(
    'project',
    projects.map((p) => p.id),
  );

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
          const skills = skillsById.get(p.id) ?? [];
          const links = [
            p.github_url?.trim() ? { label: 'GitHub', href: p.github_url.trim() } : null,
            p.live_url?.trim() ? { label: 'Live', href: p.live_url.trim() } : null,
            pUrl ? { label: 'Link', href: pUrl } : null,
          ].filter((l): l is { label: string; href: string } => l !== null);
          return (
            <EditorCard
              key={p.id}
              filename={resolveCardFilename(p.card_filename, p.slug, skills[0]?.name)}
              title={p.title}
              href={`/projects/${p.slug}`}
              description={p.short_description}
              descriptionLines={2}
              imageUrl={p.image_url}
              artSeed={p.slug}
              accentVar="var(--accent-about)"
              showImage={p.show_image}
              chips={skills.map((s) => s.name)}
              meta={
                via ? (
                  <div className="mt-1 font-mono text-[11px] text-text-faint">via {via}</div>
                ) : p.status ? (
                  <div className="mt-1 font-mono text-[11px] text-text-faint">{p.status}</div>
                ) : undefined
              }
              footerExtra={
                links.length > 0 ? (
                  <span className="flex flex-wrap gap-3 font-mono text-[12px]">
                    {links.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-text-faint transition-colors hover:text-text"
                      >
                        {l.label} <span aria-hidden>↗</span>
                      </a>
                    ))}
                  </span>
                ) : undefined
              }
            />
          );
        })}
      </div>
    </Container>
  );
}
