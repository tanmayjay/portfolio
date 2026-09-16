import type { Metadata } from 'next';

import { Container } from '@/components/layout/container';
import { EditorCard } from '@/components/public/editor-card';
import { getServices } from '@/lib/data/services';
import { getSkillsForEntities } from '@/lib/data/entity-skills';
import { resolveCardFilename } from '@/lib/card-filename';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Services',
  description: 'How I can help — architecture review, systems consulting, technical advising.',
};

export default async function ServicesPage() {
  const services = await getServices();
  const skillsById = await getSkillsForEntities(
    'service',
    services.map((s) => s.id),
  );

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
        {services.map((s) => {
          const skills = skillsById.get(s.id) ?? [];
          return (
            <EditorCard
              key={s.id}
              filename={resolveCardFilename(s.card_filename, s.slug, skills[0]?.name)}
              title={s.title}
              href={`/services/${s.slug}`}
              description={s.description}
              imageUrl={s.image_url}
              artSeed={s.slug}
              accentVar="var(--accent-services)"
              showImage={s.show_image}
              chips={skills.map((skill) => skill.name)}
            />
          );
        })}
      </div>
    </Container>
  );
}
