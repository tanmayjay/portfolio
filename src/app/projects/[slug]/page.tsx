import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Container } from '@/components/layout/container';
import { buttonClassName } from '@/components/ui/button';
import { EntitySkillPills } from '@/components/public/entity-skills';
import { getSkillsForEntities } from '@/lib/data/entity-skills';
import { getProjectBySlug } from '@/lib/data/projects';

export const revalidate = 60;

export async function generateStaticParams() {
  const { createStaticClient } = await import('@/lib/supabase/static');
  const supabase = createStaticClient();
  const { data } = await supabase.from('projects').select('slug');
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
  const { data: project } = await supabase
    .from('projects')
    .select('title, slug, short_description, description, image_url')
    .eq('slug', slug)
    .maybeSingle();
  if (!project) return { title: 'Project not found' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const description = project.short_description ?? project.description?.slice(0, 160) ?? undefined;
  const images = project.image_url ? [project.image_url] : undefined;
  return {
    title: project.title,
    description,
    openGraph: {
      title: project.title,
      description: project.short_description ?? undefined,
      images,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description,
      images,
    },
    alternates: { canonical: `${siteUrl}/projects/${slug}` },
  };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const skillsById = await getSkillsForEntities('project', [project.id]);

  return (
    <Container className="py-16">
      <Link
        href="/projects"
        className="text-sm text-text-muted transition-colors hover:text-text hover:underline"
      >
        ← All projects
      </Link>
      <h1 className="mt-4 font-display text-[34px] leading-tight text-text">{project.title}</h1>
      <div className="mt-2 font-mono text-xs text-text-faint">
        {(project as unknown as { associated_with?: string | null }).associated_with
          ? `via ${(project as unknown as { associated_with?: string | null }).associated_with}`
          : 'Personal'}
        {project.status ? ` · ${project.status}` : ''}
      </div>
      {project.short_description && (
        <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-text-muted">
          {project.short_description}
        </p>
      )}
      {project.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.image_url}
          alt={`${project.title} cover`}
          className="mt-8 max-h-[420px] w-full rounded-xl object-cover"
        />
      )}
      {project.description && (
        <div className="prose mt-8 max-w-none text-text-dim">
          <p className="whitespace-pre-wrap leading-7">{project.description}</p>
        </div>
      )}
      <EntitySkillPills skills={skillsById.get(project.id) ?? []} label="Applied Tech Stack" />
      <div className="mt-8 flex flex-wrap gap-3">
        {(project as unknown as { project_url?: string | null }).project_url && (
          <Link
            href={(project as unknown as { project_url: string }).project_url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClassName({ variant: 'primary' })}
          >
            View project
          </Link>
        )}
        {project.github_url && (
          <Link
            href={project.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClassName({ variant: 'ghost' })}
          >
            GitHub
          </Link>
        )}
        {project.live_url && (
          <Link
            href={project.live_url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClassName({ variant: 'ghost' })}
          >
            Live
          </Link>
        )}
      </div>
    </Container>
  );
}
