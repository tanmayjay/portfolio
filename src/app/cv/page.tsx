import type { Metadata } from 'next';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { ContactQr } from '@/components/public/contact-qr';
import { OrgLogo } from '@/components/public/org-logo';
import { buttonClassName } from '@/components/ui/button';
import { PrintButton } from '@/components/cv/print-button';
import { createStaticClient } from '@/lib/supabase/static';
import { personJsonLd } from '@/lib/seo/social';
import { getProfile } from '@/lib/data/profile';
import { getSiteSettings } from '@/lib/data/site-settings';
import { getExperiences } from '@/lib/data/experiences';
import { getEducation } from '@/lib/data/education';
import { getSkillCategories } from '@/lib/data/skill-categories';
import { getSkills, groupSkillsByCategory } from '@/lib/data/skills';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const supabase = createStaticClient();
  const { data: cv } = await supabase
    .from('cv_settings')
    .select('seo_title, seo_description, is_indexable')
    .maybeSingle();
  const title = cv?.seo_title ?? 'CV — Tanmay Kirtania';
  const description =
    cv?.seo_description ?? 'Full Stack Software Engineer — Node.js, WordPress & WooCommerce CV.';
  return {
    // Absolute: the DB seo_title already contains the name, so the layout
    // `%s — siteName` template must not append it a second time.
    title: { absolute: title },
    description,
    robots: cv?.is_indexable === false ? { index: false, follow: false } : undefined,
  };
}

function formatPeriod(start: string | null, end: string | null, isCurrent?: boolean): string {
  if (!start) return '';
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  if (isCurrent || !end) return `${fmt(start)} — Present`;
  return `${fmt(start)} — ${fmt(end)}`;
}

function LinkedName({ name, url }: { name: string; url?: string | null }) {
  if (url) {
    return (
      <Link href={url} target="_blank" rel="noopener noreferrer" className="hover:underline">
        {name}
      </Link>
    );
  }
  return <>{name}</>;
}

export default async function CvPage() {
  const supabase = createStaticClient();
  const [{ data: cv }, profile, siteSettings, experiences, education, skills, skillCategories] =
    await Promise.all([
      supabase.from('cv_settings').select('*').maybeSingle(),
      getProfile(),
      getSiteSettings(),
      getExperiences(),
      getEducation(),
      getSkills(),
      getSkillCategories(),
    ]);
  // Portrait alt follows the DB SEO title (same string as the <title> tag).
  const portraitAlt =
    siteSettings?.default_seo_title?.trim() ??
    `${profile?.name ?? 'Tanmay Kirtania'} — Software Engineer`;

  // Skills grouped by category in admin display_order (uncategorized last).
  const categoryLabels = new Map(skillCategories.map((c) => [c.slug, c.label] as const));
  const categoryOrder = new Map(skillCategories.map((c) => [c.slug, c.display_order] as const));
  const skillsByCategory = Object.entries(groupSkillsByCategory(skills)).sort(
    ([a], [b]) =>
      (categoryOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
        (categoryOrder.get(b) ?? Number.MAX_SAFE_INTEGER) || a.localeCompare(b),
  );

  // Signed URL for private documents bucket (service-role if needed, else publicUrl)
  let pdfHref: string | null = cv?.pdf_url ?? null;
  if (!pdfHref && cv?.pdf_storage_path) {
    const { data } = await supabase.storage
      .from('documents')
      .createSignedUrl(cv.pdf_storage_path.replace(/^documents\//, ''), 3600);
    pdfHref = data?.signedUrl ?? null;
  }

  return (
    <Container className="cv-print py-10 print:py-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-8">
        <div className="flex items-center gap-4">
          {profile?.profile_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.profile_image_url}
              alt={portraitAlt}
              className="h-28 w-28 shrink-0 rounded-[10px] border border-border object-cover print:h-20 print:w-20"
            />
          )}
          <div>
            <h1 className="font-display text-[34px] text-text">
              {cv?.title ?? profile?.name ?? 'Tanmay Kirtania'}
            </h1>
            <div className="mt-1 text-[14.5px] text-[var(--accent-about)]">
              {cv?.subtitle ??
                profile?.headline ??
                'Senior Software Engineer — WordPress & WooCommerce'}
            </div>
            {profile?.location && (
              <div className="mt-1 text-sm text-text-faint">
                {profile.location} · {profile.email}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2 print:hidden">
          {pdfHref && (
            <Link
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClassName({ variant: 'primary' })}
            >
              Download PDF
            </Link>
          )}
          <PrintButton />
        </div>
      </div>

      {/* For print, we render a plain button that triggers print via client, but SSR fallback is link */}
      <style>{`@media print { header, footer { display: none; } }`}</style>

      <div className="mx-auto mt-8 max-w-[760px]">
        {cv?.professional_summary?.trim() && (
          <section className="mb-10">
            <h2 className="border-b border-border pb-2 text-xs uppercase tracking-wide text-text-faint">
              Summary
            </h2>
            <div className="mt-3 space-y-3">
              {cv.professional_summary.split(/\n\s*\n/).map((para, i) => (
                <p key={i} className="whitespace-pre-wrap text-[14px] leading-6 text-text-muted">
                  {para.trim()}
                </p>
              ))}
            </div>
          </section>
        )}

        {experiences.length > 0 && (
          <section className="mb-10">
            <h2 className="border-b border-border pb-2 text-xs uppercase tracking-wide text-text-faint">
              Experience
            </h2>
            <div className="mt-4 space-y-6">
              {experiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-[15px] text-text">
                      <OrgLogo
                        src={exp.company_logo_url}
                        name={exp.company}
                        variant="company"
                        className="h-8 w-8 rounded-[6px]"
                      />
                      <span>
                        {exp.position} — <LinkedName name={exp.company} url={exp.company_url} />
                      </span>
                    </h3>
                    <span className="font-mono text-xs text-text-faint">
                      {formatPeriod(exp.start_date, exp.end_date, exp.is_current)}
                    </span>
                  </div>
                  {(exp.team_name || exp.product_name) && (
                    <div className="mt-0.5 text-[12.5px] text-text-muted">
                      {exp.team_name && (
                        <>
                          Team <LinkedName name={exp.team_name} url={exp.team_url} />
                        </>
                      )}
                      {exp.team_name && exp.product_name && ' · '}
                      {exp.product_name && (
                        <LinkedName name={exp.product_name} url={exp.product_url} />
                      )}
                    </div>
                  )}
                  {exp.summary && (
                    <p className="mt-1 text-[13.5px] leading-6 text-text-muted">{exp.summary}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="mb-10">
            <h2 className="border-b border-border pb-2 text-xs uppercase tracking-wide text-text-faint">
              Education
            </h2>
            <div className="mt-4 space-y-3">
              {education.map((edu) => (
                <div key={edu.id} className="flex justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <OrgLogo
                      src={edu.logo_url}
                      name={edu.institution}
                      variant="institution"
                      className="h-8 w-8 rounded-[6px]"
                    />
                    <div>
                      <div className="text-sm text-text">
                        <LinkedName name={edu.institution} url={edu.institution_url} />
                      </div>
                      <div className="text-xs text-text-muted">
                        {edu.degree}
                        {edu.field ? ` · ${edu.field}` : ''}
                        {edu.location ? ` · ${edu.location}` : ''}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-text-faint">
                    {formatPeriod(edu.start_date, edu.end_date)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {skillsByCategory.length > 0 && (
          <section className="mb-10">
            <h2 className="border-b border-border pb-2 text-xs uppercase tracking-wide text-text-faint">
              Skills
            </h2>
            <div className="mt-3 space-y-2.5">
              {skillsByCategory.map(([category, list]) => (
                <div key={category} className="flex flex-col gap-1.5 sm:flex-row sm:gap-3">
                  <div className="shrink-0 font-mono text-[11px] uppercase tracking-wide text-text-faint sm:w-28 sm:pt-1">
                    {categoryLabels.get(category) ?? category}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {list.map((s) => (
                      <span
                        key={s.id}
                        className="rounded border border-border bg-bg-raised px-2 py-1 font-mono text-xs text-text-muted"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {!pdfHref && (
          <p className="text-xs text-text-faint">
            PDF: upload to Storage documents/cv/cv.pdf and set cv_settings.pdf_storage_path/pdf_url
            in admin.
          </p>
        )}
      </div>

      {profile?.qr_enabled === true && profile?.qr_image_url?.trim() && (
        <div className="mx-auto mt-10 max-w-[760px] rounded-[10px] border border-border bg-bg-card p-6">
          <ContactQr src={profile.qr_image_url} />
        </div>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            personJsonLd(profile, process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
          ),
        }}
      />
    </Container>
  );
}
