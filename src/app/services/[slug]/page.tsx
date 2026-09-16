import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Container } from '@/components/layout/container';
import { buttonClassName } from '@/components/ui/button';
import { EntitySkillPills } from '@/components/public/entity-skills';
import { getSkillsForEntities } from '@/lib/data/entity-skills';
import { getServiceBySlug } from '@/lib/data/services';

export const revalidate = 60;

export async function generateStaticParams() {
  const { createStaticClient } = await import('@/lib/supabase/static');
  const supabase = createStaticClient();
  const { data } = await supabase.from('services').select('slug').eq('is_visible', true);
  return (data ?? []).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { createStaticClient } = await import('@/lib/supabase/static');
  const supabase = createStaticClient();
  const { data: service } = await supabase
    .from('services')
    .select('title, slug, description, image_url')
    .eq('slug', slug)
    .eq('is_visible', true)
    .maybeSingle();
  if (!service) return { title: 'Service not found' };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const description = service.description?.slice(0, 160) ?? undefined;
  const images = service.image_url ? [service.image_url] : undefined;
  return {
    title: service.title,
    description,
    openGraph: {
      title: service.title,
      description,
      images,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: service.title,
      description,
      images,
    },
    alternates: { canonical: `${siteUrl}/services/${slug}` },
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();
  const skillsById = await getSkillsForEntities('service', [service.id]);

  const isContactLink = service.cta_url?.startsWith('/contact');

  return (
    <Container className="py-16">
      <Link
        href="/services"
        className="text-sm text-text-muted transition-colors hover:text-text hover:underline"
      >
        ← All services
      </Link>
      <h1 className="mt-4 font-display text-[34px] leading-tight text-text">{service.title}</h1>
      {service.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={service.image_url}
          alt={`${service.title} cover`}
          className="mt-8 max-h-[420px] w-full rounded-xl object-cover"
        />
      )}
      {service.description && (
        <div className="prose mt-8 max-w-none text-text-dim">
          <p className="whitespace-pre-wrap leading-7">{service.description}</p>
        </div>
      )}
      <EntitySkillPills skills={skillsById.get(service.id) ?? []} label="Preferred Tech Stack" />
      {service.cta_url && service.cta_label && (
        <Link
          href={service.cta_url}
          target={isContactLink ? undefined : '_blank'}
          rel={isContactLink ? undefined : 'noopener noreferrer'}
          className={buttonClassName({ variant: 'primary', className: 'mt-8' })}
        >
          {service.cta_label}
        </Link>
      )}
    </Container>
  );
}
