import { Fragment } from 'react';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { SectionSeparator } from '@/components/layout/section-separator';
import { AdminHint } from '@/components/admin/admin-hint';
import { UpvoteButton } from '@/components/blog/upvote-button';
import { CardSlider } from '@/components/public/card-slider';
import { MasonryGrid } from '@/components/public/masonry-grid';
import { OrgLogo } from '@/components/public/org-logo';
import { EntitySkillPills } from '@/components/public/entity-skills';
import type { Post } from '@/lib/data/posts';
import type { getEducation } from '@/lib/data/education';
import type { getExperiences } from '@/lib/data/experiences';
import type { getProfile } from '@/lib/data/profile';
import type { getProjects } from '@/lib/data/projects';
import type { getServices } from '@/lib/data/services';
import type { getProducts } from '@/lib/data/products';
import { groupSkillsByCategory, type Skill, type getSkills } from '@/lib/data/skills';

export type EntitySkillMaps = {
  experience: Map<string, Skill[]>;
  education: Map<string, Skill[]>;
  project: Map<string, Skill[]>;
  service: Map<string, Skill[]>;
};

export type SectionKey =
  'about' | 'experience' | 'projects' | 'education' | 'skills' | 'services' | 'products' | 'blog';

export const CANONICAL_ORDER: SectionKey[] = [
  'about',
  'experience',
  'projects',
  'education',
  'skills',
  'services',
  'products',
  'blog',
];

const SEPARATORS: Record<SectionKey, { command: string; label: string; accentVar: string }> = {
  about: { command: 'cat about.md', label: 'ABOUT', accentVar: 'var(--accent-about)' },
  experience: {
    command: 'history --experience',
    label: 'EXPERIENCE',
    accentVar: 'var(--accent-experience)',
  },
  projects: { command: 'ls ./projects', label: 'PROJECTS', accentVar: 'var(--text-faint)' },
  education: {
    command: 'cat education.txt',
    label: 'EDUCATION',
    accentVar: 'var(--accent-education)',
  },
  skills: { command: 'ls ./skills', label: 'SKILLS', accentVar: 'var(--text-faint)' },
  services: {
    command: 'cat services.txt',
    label: 'SERVICES',
    accentVar: 'var(--accent-services)',
  },
  products: {
    command: 'ls ./products',
    label: 'PRODUCTS',
    accentVar: 'var(--accent-products)',
  },
  blog: { command: 'tail -n 3 ./blog', label: 'WRITING', accentVar: 'var(--accent-blog)' },
};

function navAnchor(href: string): SectionKey | null {
  const h = href.trim().replace(/^\//, '');
  if (!h.startsWith('#')) return null;
  const anchor = h.slice(1).toLowerCase();
  // Legacy menu href from before the education/skills split.
  const key = anchor === 'qualifications' ? 'education' : anchor;
  return (CANONICAL_ORDER as string[]).includes(key) ? (key as SectionKey) : null;
}

/**
 * Homepage middle-section order follows the visible header navigation
 * (`display_order`). Sections missing from the nav still render — appended
 * in canonical order. Non-anchor nav items (routes, externals) are ignored.
 */
export function resolveSectionOrder(
  navItems: { href: string; is_visible: boolean }[],
): SectionKey[] {
  const seen = new Set<SectionKey>();
  const ordered: SectionKey[] = [];
  for (const item of navItems) {
    if (!item.is_visible) continue;
    const key = navAnchor(item.href);
    if (key && !seen.has(key)) {
      seen.add(key);
      ordered.push(key);
    }
  }
  for (const key of CANONICAL_ORDER) {
    if (!seen.has(key)) ordered.push(key);
  }
  return ordered;
}

function formatPeriod(start: string | null, end: string | null, isCurrent?: boolean): string {
  if (!start) return '';
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
    });
  if (isCurrent || !end) return `${fmt(start)} — Present`;
  return `${fmt(start)} — ${fmt(end)}`;
}

/**
 * Name that becomes an outbound link when its URL is provided,
 * plain text otherwise. Used for company / team / product / institution.
 */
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

function SkillIcon({ icon }: { icon: string | null; name: string }) {
  if (!icon?.trim()) return null;
  const v = icon.trim();
  const isUrl =
    /^https?:\/\//i.test(v) || v.startsWith('/') || /\.(png|jpe?g|svg|webp|avif)$/i.test(v);
  if (isUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={v}
        alt=""
        className="h-3.5 w-3.5 shrink-0 rounded-[3px] object-contain"
        loading="lazy"
      />
    );
  }
  return <span className="shrink-0 text-[12px] leading-none">{v.slice(0, 2)}</span>;
}

function SkillPill({
  skill,
  categoryLabel,
  featured = false,
}: {
  skill: {
    name: string;
    category: string;
    icon: string | null;
    description?: string | null;
    years_experience: number | null;
  };
  categoryLabel: string;
  featured?: boolean;
}) {
  const hasMeta = !!(
    skill.description?.trim() ||
    skill.years_experience != null ||
    skill.icon?.trim()
  );
  return (
    <span className="group relative inline-flex">
      <span
        className={
          featured
            ? 'inline-flex items-center gap-1.5 rounded-[8px] border border-green/30 bg-green/[0.07] px-3.5 py-1.5 font-mono text-[13px] text-text'
            : 'inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-bg-raised px-2.5 py-1 font-mono text-[12px] text-text-muted'
        }
      >
        <SkillIcon icon={skill.icon} name={skill.name} />
        {skill.name}
      </span>
      {hasMeta && (
        <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-[260px] -translate-x-1/2 rounded-lg border border-border bg-bg-card p-3 text-left shadow-xl group-hover:block group-focus-within:block">
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-text-faint">
            <SkillIcon icon={skill.icon} name={skill.name} />
            {categoryLabel}
            {skill.years_experience != null && (
              <span className="ml-auto font-mono text-[11px] normal-case tracking-normal text-text-muted">
                {skill.years_experience} {skill.years_experience === 1 ? 'year' : 'years'}
              </span>
            )}
          </span>
          <span className="mt-1 block font-display text-[13px] leading-tight text-text">
            {skill.name}
          </span>
          {skill.description?.trim() ? (
            <span className="mt-1 block text-[12px] leading-5 text-text-muted">
              {skill.description.trim()}
            </span>
          ) : skill.years_experience != null ? (
            <span className="mt-1 block text-[12px] text-text-faint">
              No description added — use the admin to add one.
            </span>
          ) : null}
          <span
            className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 border-b border-r border-border bg-bg-card"
            aria-hidden
          />
        </span>
      )}
    </span>
  );
}

type HomeSectionsProps = {
  profile: Awaited<ReturnType<typeof getProfile>>;
  experiences: Awaited<ReturnType<typeof getExperiences>>;
  education: Awaited<ReturnType<typeof getEducation>>;
  skills: Awaited<ReturnType<typeof getSkills>>;
  projects: Awaited<ReturnType<typeof getProjects>>;
  services: Awaited<ReturnType<typeof getServices>>;
  products?: Awaited<ReturnType<typeof getProducts>>;
  latestPosts: Post[];
  upvoteCounts?: Map<string, number>;
  order: SectionKey[];
  entitySkills: EntitySkillMaps;
  skillCategories: { slug: string; label: string; display_order: number }[];
};

function yearsSince(earliest: string | null): number | null {
  if (!earliest) return null;
  const start = new Date(earliest).getTime();
  if (Number.isNaN(start)) return null;
  const years = (Date.now() - start) / (365.25 * 24 * 3600 * 1000);
  return years < 1 ? null : Math.floor(years);
}

function AboutSection({
  profile,
  skills,
  experiences,
  projectCount,
  serviceCount,
  educationCount,
  hasGroupedSkills,
}: Pick<HomeSectionsProps, 'profile' | 'skills' | 'experiences'> & {
  projectCount: number;
  serviceCount: number;
  educationCount: number;
  hasGroupedSkills: boolean;
}) {
  const earliestStart =
    experiences
      .map((e) => e.start_date)
      .filter((d): d is string => !!d)
      .sort()[0] ?? null;
  const years = yearsSince(earliestStart);
  const stats = [
    years != null ? { value: `${years}+`, label: 'Years experience' } : null,
    experiences.length > 0
      ? { value: String(experiences.length), label: experiences.length === 1 ? 'Role' : 'Roles' }
      : null,
    projectCount > 0 ? { value: String(projectCount), label: 'Projects shipped' } : null,
    serviceCount > 0
      ? { value: String(serviceCount), label: serviceCount === 1 ? 'Service' : 'Services' }
      : null,
    skills.length > 0 ? { value: String(skills.length), label: 'Skills' } : null,
    educationCount > 0
      ? {
          value: String(educationCount),
          label: educationCount === 1 ? 'Qualification' : 'Qualifications',
        }
      : null,
  ]
    .filter((s): s is { value: string; label: string } => s !== null)
    .slice(0, 6);
  return (
    <section id="about" className="py-[88px]">
      <Container>
        <div className="text-[13px] text-[var(--accent-about)]">About</div>
        <h2 className="mt-2 text-[28px] leading-tight">
          {profile?.about_heading?.trim() || 'Backend-leaning, but I ship the whole stack.'}
        </h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="group relative overflow-hidden rounded-[14px] border border-border bg-bg-card p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-about)_18%,var(--border))] sm:p-6">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-about) 7%, transparent), transparent 55%)',
              }}
            />
            <div className="relative space-y-4 leading-7 text-text-muted">
              {(
                profile?.bio ??
                'Currently Senior Software Engineer at Awesome Motive (OptinMonster & WPForms). Previously Tech Lead for WP ERP — an HRM, CRM & Accounting ERP powering 10k+ businesses.'
              )
                .split(/\n\s*\n/)
                .map((para, i) => (
                  <p key={i} className="whitespace-pre-wrap">
                    {para.trim()}
                  </p>
                ))}
            </div>
            {profile?.location && (
              <p className="relative mt-4 border-t border-border pt-3 text-[13px] text-text-faint">
                {profile.location}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-5">
            {hasGroupedSkills && (
              <div>
                <p className="text-[12.5px] text-text-faint">Core stack</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills
                    .filter((s) => s.is_featured)
                    .map((skill) => (
                      <span
                        key={skill.id}
                        className="rounded-[6px] border border-border bg-bg-raised px-2.5 py-1 font-mono text-[12px] text-text-muted"
                      >
                        {skill.name}
                      </span>
                    ))}
                </div>
              </div>
            )}
            {stats.length > 0 && (
              <div>
                <p className="text-[12.5px] text-text-faint">At a glance</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="group/stat relative overflow-hidden rounded-[10px] border border-border bg-bg-card p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-about)_20%,var(--border))]"
                    >
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/stat:opacity-100"
                        style={{
                          background:
                            'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-about) 8%, transparent), transparent 60%)',
                        }}
                      />
                      <div className="relative font-mono text-[20px] leading-none text-green">
                        {s.value}
                      </div>
                      <div className="relative mt-1.5 text-[12px] leading-tight text-text-faint">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

function parseExperienceBullets(raw: string | null): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[•\-*·]\s*/, '').trim())
    .filter(Boolean);
}

function ExperienceSection({
  experiences,
  skillsById,
}: Pick<HomeSectionsProps, 'experiences'> & { skillsById: Map<string, Skill[]> }) {
  if (experiences.length === 0) return null;
  return (
    <section id="experience" className="py-[88px]">
      <Container>
        <div className="text-[13px] text-[var(--accent-experience)]">Experience</div>
        <h2 className="mt-2 text-[28px]">Where I&apos;ve worked</h2>
        <div className="relative mt-10 pl-6">
          <div
            className="pointer-events-none absolute bottom-2 left-[5px] top-2 w-px bg-border"
            aria-hidden
          />
          <div className="space-y-4">
            {experiences.map((exp) => {
              const bullets = parseExperienceBullets(exp.description);
              return (
                <div key={exp.id} className="relative">
                  <div
                    className="absolute -left-6 top-6 h-[9px] w-[9px] rounded-full bg-[var(--accent-experience)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent-experience)_14%,transparent)]"
                    aria-hidden
                  />
                  <div className="group relative overflow-hidden rounded-[14px] border border-border bg-bg-card p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-experience)_18%,var(--border))]">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-experience) 7%, transparent), transparent 55%)',
                      }}
                    />
                    <div className="relative">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="font-display text-[17px] leading-tight text-text">
                          {exp.position}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-bg-raised px-2.5 py-1 font-mono text-[11px] tracking-wide text-text-faint">
                          <span
                            className={
                              exp.is_current
                                ? 'h-1.5 w-1.5 rounded-full bg-[var(--accent-experience)] shadow-[0_0_6px_color-mix(in_srgb,var(--accent-experience)_55%,transparent)]'
                                : 'h-1.5 w-1.5 rounded-full bg-border'
                            }
                            aria-hidden
                          />
                          {formatPeriod(exp.start_date, exp.end_date, exp.is_current)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2.5 text-[13.5px] text-[var(--accent-experience)]">
                        <OrgLogo src={exp.company_logo_url} name={exp.company} variant="company" />
                        <span className="leading-none">
                          <LinkedName name={exp.company} url={exp.company_url} />
                          {exp.team_name && (
                            <>
                              {' · '}
                              <LinkedName name={exp.team_name} url={exp.team_url} />
                            </>
                          )}
                          {exp.product_name && (
                            <>
                              {' · '}
                              <LinkedName name={exp.product_name} url={exp.product_url} />
                            </>
                          )}
                          {exp.employment_type && (
                            <span className="text-text-faint"> · {exp.employment_type}</span>
                          )}
                          {exp.location && (
                            <span className="text-text-faint"> · {exp.location}</span>
                          )}
                        </span>
                      </div>

                      {exp.summary && (
                        <div className="relative mt-3 overflow-hidden rounded-[10px] border border-[color-mix(in_srgb,var(--accent-experience)_16%,var(--border))] bg-[color-mix(in_srgb,var(--accent-experience)_7%,var(--bg-card))] px-3.5 py-2.5">
                          <div
                            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[var(--accent-experience)]"
                            aria-hidden
                          />
                          <p className="text-[13px] font-[500] leading-[1.6] text-text">
                            {exp.summary}
                          </p>
                        </div>
                      )}

                      {bullets.length > 0 && (
                        <ul className="mt-3.5 space-y-[7px]">
                          {bullets.map((bullet, i) => (
                            <li key={i} className="flex gap-2.5">
                              <span
                                aria-hidden
                                className="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--accent-experience)] shadow-[0_0_0_2.5px_color-mix(in_srgb,var(--accent-experience)_16%,transparent)]"
                              />
                              <span className="text-[13px] leading-[1.6] text-text-muted">
                                {bullet}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {(skillsById.get(exp.id)?.length ?? 0) > 0 && (
                        <div className="mt-3.5 border-t border-border pt-3">
                          <EntitySkillPills skills={skillsById.get(exp.id) ?? []} />
                        </div>
                      )}
                      {(skillsById.get(exp.id)?.length ?? 0) === 0 &&
                        bullets.length === 0 &&
                        !exp.summary && (
                          <div className="mt-3">
                            <EntitySkillPills skills={[]} />
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}

function ProjectsSection({ projects }: Pick<HomeSectionsProps, 'projects'>) {
  return (
    <section id="projects" className="py-[88px]">
      <Container>
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[13px] text-text-faint">Projects</div>
            <h2 className="mt-2 text-[28px]">Selected work</h2>
          </div>
          <Link
            href="/projects"
            aria-label="View all projects"
            className="group inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-text"
          >
            View all
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
        {projects.length > 0 ? (
          <div className="mt-8">
            <CardSlider ariaLabel="Projects">
              {projects.map((p) => {
                const pUrl = (p as unknown as { project_url?: string | null }).project_url?.trim();
                const via = (
                  p as unknown as { associated_with?: string | null }
                ).associated_with?.trim();
                const hasLinks = !!p.github_url?.trim() || !!p.live_url?.trim() || !!pUrl;
                return (
                  <div
                    key={p.id}
                    className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-about)_18%,var(--border))]"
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
                          className="h-[140px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="h-[140px] w-full bg-gradient-to-br from-[rgba(255,255,255,0.06)] to-bg-raised" />
                      )}
                    </Link>
                    <div className="relative flex flex-1 flex-col p-5">
                      <Link href={`/projects/${p.slug}`} className="block">
                        <div className="font-display text-[16px] leading-tight text-text">
                          {p.title}
                        </div>
                      </Link>
                      {via && (
                        <div className="mt-1 font-mono text-[11px] text-text-faint">via {via}</div>
                      )}
                      {p.short_description && (
                        <p className="mt-2 line-clamp-2 text-[13.5px] leading-6 text-text-muted">
                          {p.short_description}
                        </p>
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
            </CardSlider>
          </div>
        ) : (
          <AdminHint text="Projects will appear here once added." href="/admin/projects" />
        )}
      </Container>
    </section>
  );
}

function EducationSection({
  education,
  skillsById,
}: Pick<HomeSectionsProps, 'education'> & { skillsById: Map<string, Skill[]> }) {
  return (
    <section id="education" className="py-[88px]">
      <Container>
        <div className="text-[13px] text-[var(--accent-education)]">Qualifications</div>
        <h2 className="mt-2 text-[28px]">Education</h2>
        {education.length > 0 ? (
          <div className="relative mt-10 pl-6">
            <div
              className="pointer-events-none absolute bottom-2 left-[5px] top-2 w-px bg-border"
              aria-hidden
            />
            <div className="space-y-4">
              {education.map((edu) => (
                <div key={edu.id} className="relative">
                  <div
                    className="absolute -left-6 top-6 h-[9px] w-[9px] rounded-full bg-[var(--accent-education)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent-education)_14%,transparent)]"
                    aria-hidden
                  />
                  <div className="group relative overflow-hidden rounded-[14px] border border-border bg-bg-card p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-education)_18%,var(--border))]">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-education) 7%, transparent), transparent 55%)',
                      }}
                    />
                    <div className="relative">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="flex items-center gap-2.5 font-display text-[17px] leading-tight text-text">
                          <OrgLogo
                            src={edu.logo_url}
                            name={edu.institution}
                            variant="institution"
                          />
                          <LinkedName name={edu.institution} url={edu.institution_url} />
                        </h3>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-bg-raised px-2.5 py-1 font-mono text-[11px] tracking-wide text-text-faint">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[var(--accent-education)] shadow-[0_0_6px_color-mix(in_srgb,var(--accent-education)_55%,transparent)]"
                            aria-hidden
                          />
                          {formatPeriod(edu.start_date, edu.end_date)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[13.5px] text-[var(--accent-education)]">
                          {edu.degree}
                          {edu.field ? ` · ${edu.field}` : ''}
                          {edu.location && (
                            <span className="text-text-faint"> · {edu.location}</span>
                          )}
                        </div>
                        {(() => {
                          const gpa = (edu as unknown as { gpa?: number | null }).gpa ?? null;
                          if (gpa == null) return null;
                          const scale =
                            (edu as unknown as { gpa_scale?: number | null }).gpa_scale ?? 4;
                          const fmt = (n: number) => Number(n).toFixed(2);
                          const fmtScale = Number.isInteger(scale) ? String(scale) : fmt(scale);
                          return (
                            <span className="inline-flex shrink-0 items-center rounded-full border border-[color-mix(in_srgb,var(--accent-education)_20%,var(--border))] bg-[color-mix(in_srgb,var(--accent-education)_10%,transparent)] px-2.5 py-1 font-mono text-[11px] tracking-wide text-[var(--accent-education)]">
                              CGPA {fmt(gpa)} out of {fmtScale}
                            </span>
                          );
                        })()}
                      </div>

                      {edu.description && (
                        <div className="relative mt-3 overflow-hidden rounded-[10px] border border-[color-mix(in_srgb,var(--accent-education)_16%,var(--border))] bg-[color-mix(in_srgb,var(--accent-education)_7%,var(--bg-card))] px-3.5 py-2.5">
                          <div
                            className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[var(--accent-education)]"
                            aria-hidden
                          />
                          <p className="text-[13px] font-[500] leading-[1.6] text-text">
                            {edu.description}
                          </p>
                        </div>
                      )}

                      {(skillsById.get(edu.id)?.length ?? 0) > 0 && (
                        <div className="mt-3.5 border-t border-border pt-2 [&>div]:!mt-2">
                          <EntitySkillPills skills={skillsById.get(edu.id) ?? []} />
                        </div>
                      )}
                      {(skillsById.get(edu.id)?.length ?? 0) === 0 && !edu.description && (
                        <div className="mt-3">
                          <EntitySkillPills skills={skillsById.get(edu.id) ?? []} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <AdminHint text="Education will appear here once added." href="/admin/education" />
        )}
      </Container>
    </section>
  );
}

const SKILL_ACCENTS = [
  'var(--accent-about)',
  'var(--accent-experience)',
  'var(--accent-education)',
  'var(--accent-services)',
  'var(--accent-products)',
  'var(--accent-blog)',
] as const;

/** Stable accent per category slug — survives reordering/new categories. */
function skillAccentFor(slug: string): (typeof SKILL_ACCENTS)[number] {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  return SKILL_ACCENTS[hash % SKILL_ACCENTS.length];
}

function SkillsSection({
  hasGroupedSkills,
  goToSkills,
  restGroupedSkills,
  categoryLabels,
  categoryOrder,
}: {
  hasGroupedSkills: boolean;
  goToSkills: Awaited<ReturnType<typeof getSkills>>;
  restGroupedSkills: Record<string, Awaited<ReturnType<typeof getSkills>>>;
  categoryLabels: Map<string, string>;
  categoryOrder: Map<string, number>;
}) {
  return (
    <section id="skills" className="py-[88px]">
      <Container>
        <div className="text-[13px] text-text-faint">Skills</div>
        <h2 className="mt-2 text-[28px]">Toolbox</h2>
        {hasGroupedSkills ? (
          <>
            {goToSkills.length > 0 && (
              <div className="mt-6">
                <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                  Go-to stack
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {goToSkills.map((s) => (
                    <SkillPill
                      key={s.id}
                      skill={s}
                      categoryLabel={categoryLabels.get(s.category) ?? s.category}
                      featured
                    />
                  ))}
                </div>
              </div>
            )}
            {Object.keys(restGroupedSkills).length > 0 && (
              <MasonryGrid className="mt-8">
                {Object.entries(restGroupedSkills)
                  .sort(
                    ([a], [b]) =>
                      (categoryOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
                        (categoryOrder.get(b) ?? Number.MAX_SAFE_INTEGER) || a.localeCompare(b),
                  )
                  .map(([cat, list]) => {
                    const accent = skillAccentFor(cat);
                    return (
                      <div
                        key={cat}
                        style={{ '--card-accent': accent } as React.CSSProperties}
                        className="group/card relative rounded-[10px] border border-border bg-bg-card p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--card-accent)_18%,var(--border))]"
                      >
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-0 rounded-[10px] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                          style={{
                            background:
                              'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--card-accent) 7%, transparent), transparent 55%)',
                          }}
                        />
                        <div className="relative">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="font-mono text-[11px] uppercase tracking-wide text-text-muted">
                              {categoryLabels.get(cat) ?? cat}
                            </div>
                            <div className="font-mono text-[11px] text-text-faint">
                              {list.length}
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {list.map((s) => (
                              <SkillPill
                                key={s.id}
                                skill={s}
                                categoryLabel={categoryLabels.get(s.category) ?? s.category}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </MasonryGrid>
            )}
          </>
        ) : (
          <AdminHint text="Skills will appear here once added." href="/admin/skills" />
        )}
      </Container>
    </section>
  );
}

function ServicesSection({ services }: Pick<HomeSectionsProps, 'services'>) {
  return (
    <section id="services" className="py-[88px]">
      <Container>
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[13px] text-[var(--accent-services)]">Services</div>
            <h2 className="mt-2 text-[28px]">How I can help</h2>
          </div>
          <Link
            href="/services"
            aria-label="View all services"
            className="group inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-text"
          >
            View all
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
        {services.length > 0 ? (
          <div className="mt-8">
            <CardSlider ariaLabel="Services">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-services)_18%,var(--border))]"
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
                      <h3 className="font-display text-[16.5px] leading-tight text-text">
                        {s.title}
                      </h3>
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
                        <span
                          aria-hidden
                          className="transition-transform group-hover:translate-x-0.5"
                        >
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </CardSlider>
          </div>
        ) : (
          <AdminHint text="Services will appear here once added." href="/admin/services" />
        )}
      </Container>
    </section>
  );
}

function ProductsSection({ products }: Pick<HomeSectionsProps, 'products'>) {
  if (!products || products.length === 0) return null;
  return (
    <section id="products" className="py-[88px]">
      <Container>
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[13px] text-[var(--accent-products)]">Products</div>
            <h2 className="mt-2 text-[28px]">What I&apos;ve shipped</h2>
          </div>
          <Link
            href="/products"
            aria-label="View all products"
            className="group inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-text"
          >
            View all
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
        <div className="mt-8">
          <CardSlider ariaLabel="Products">
            {products.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-products)_18%,var(--border))]"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-products) 7%, transparent), transparent 55%)',
                  }}
                />
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image_url}
                    alt={`${p.title} cover`}
                    loading="lazy"
                    decoding="async"
                    className="h-[160px] w-full object-cover"
                  />
                ) : (
                  <div className="h-[160px] w-full bg-gradient-to-br from-[rgba(201,127,209,0.18)] to-bg-raised" />
                )}
                <div className="relative p-5">
                  <div className="font-mono text-[10.5px] text-[var(--accent-products)]">
                    {p.status.toUpperCase()}
                  </div>
                  <div className="mt-1 font-display text-[16px] text-text">{p.title}</div>
                  {p.description && (
                    <div className="mt-1.5 line-clamp-2 text-[13.5px] text-text-muted">
                      {p.description}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </CardSlider>
        </div>
      </Container>
    </section>
  );
}

function BlogSection({
  latestPosts,
  upvoteCounts,
}: Pick<HomeSectionsProps, 'latestPosts' | 'upvoteCounts'>) {
  if (latestPosts.length === 0) return null;
  return (
    <section id="blog" className="py-[88px]">
      <Container>
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-[13px] text-[var(--accent-blog)]">Writing</div>
            <h2 className="mt-2 text-[28px]">From the blog</h2>
          </div>
          <Link
            href="/blog"
            aria-label="View all blog posts"
            className="group inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-text"
          >
            View all
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
        <div className="mt-8">
          <CardSlider ariaLabel="Blog posts">
            {latestPosts.map((post: Post) => (
              <div
                key={post.slug}
                className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors hover:border-[color-mix(in_srgb,var(--accent-blog)_18%,var(--border))]"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--accent-blog) 7%, transparent), transparent 55%)',
                  }}
                />
                <Link href={`/blog/${post.slug}`} className="relative block">
                  {post.featured_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.featured_image_url}
                      alt={`${post.title} cover`}
                      loading="lazy"
                      decoding="async"
                      className="h-[140px] w-full object-cover"
                    />
                  ) : (
                    <div className="h-[140px] w-full bg-gradient-to-br from-[rgba(95,184,201,0.18)] to-bg-raised" />
                  )}
                </Link>
                <div className="relative flex flex-1 flex-col p-5">
                  <Link href={`/blog/${post.slug}`} className="block">
                    <div className="font-display text-[15.5px] leading-snug text-text line-clamp-2">
                      {post.title}
                    </div>
                  </Link>
                  {post.excerpt && (
                    <div className="mt-2 line-clamp-2 text-[13.5px] text-text-muted">
                      {post.excerpt}
                    </div>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    {post.published_at ? (
                      <div className="font-mono text-[11.5px] text-text-faint">
                        {new Date(post.published_at).toLocaleDateString('en-US', {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    ) : (
                      <span />
                    )}
                    <UpvoteButton
                      postId={post.id}
                      slug={post.slug}
                      initialUpvotes={upvoteCounts?.get(post.id) ?? 0}
                      initialVoted={false}
                      compact
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardSlider>
        </div>
      </Container>
    </section>
  );
}

export function HomeSections(props: HomeSectionsProps) {
  const { skills, latestPosts, order } = props;
  const groupedSkills = groupSkillsByCategory(skills);
  const hasGroupedSkills = Object.keys(groupedSkills).length > 0;
  // Go-to stack: most-used skills across attached entries, featured or not.
  const usageCounts = new Map<string, number>();
  for (const byId of Object.values(props.entitySkills)) {
    for (const list of byId.values()) {
      for (const s of list) usageCounts.set(s.id, (usageCounts.get(s.id) ?? 0) + 1);
    }
  }
  const goToSkills = skills
    .sort(
      (a, b) =>
        (usageCounts.get(b.id) ?? 0) - (usageCounts.get(a.id) ?? 0) ||
        (a.display_order ?? 0) - (b.display_order ?? 0),
    )
    .slice(0, 12);
  // Category cards show the complete toolbox, featured included — a Backend
  // card without PHP/Laravel/Node would look broken. The Go-to strip above
  // stays usage-ranked so the section keeps its highlights.
  const restGroupedSkills: typeof groupedSkills = Object.fromEntries(
    Object.entries(groupedSkills).filter(([, list]) => list.length > 0),
  );

  // Products slider is implemented but hidden on the homepage until enabled.
  const SHOW_PRODUCTS_ON_HOME = false;

  const bodies: Record<SectionKey, React.ReactNode> = {
    about: (
      <AboutSection
        profile={props.profile}
        skills={skills}
        experiences={props.experiences}
        projectCount={props.projects.length}
        serviceCount={props.services.length}
        educationCount={props.education.length}
        hasGroupedSkills={hasGroupedSkills}
      />
    ),
    experience: (
      <ExperienceSection
        experiences={props.experiences}
        skillsById={props.entitySkills.experience}
      />
    ),
    projects: <ProjectsSection projects={props.projects} />,
    education: (
      <EducationSection education={props.education} skillsById={props.entitySkills.education} />
    ),
    skills: (
      <SkillsSection
        hasGroupedSkills={hasGroupedSkills}
        goToSkills={goToSkills}
        restGroupedSkills={restGroupedSkills}
        categoryLabels={new Map(props.skillCategories.map((c) => [c.slug, c.label] as const))}
        categoryOrder={
          new Map(props.skillCategories.map((c) => [c.slug, c.display_order] as const))
        }
      />
    ),
    services: <ServicesSection services={props.services} />,
    products: <ProductsSection products={props.products} />,
    blog: <BlogSection latestPosts={latestPosts} upvoteCounts={props.upvoteCounts} />,
  };

  // Blog renders nothing without posts — drop it (and its number) entirely.
  // Products stays hidden until SHOW_PRODUCTS_ON_HOME is flipped.
  const visible = order.filter((key) => {
    if (key === 'blog') return latestPosts.length > 0;
    if (key === 'products')
      return SHOW_PRODUCTS_ON_HOME && !!props.products && props.products.length > 0;
    return true;
  });

  return (
    <>
      {visible.map((key, i) => {
        const sep = SEPARATORS[key];
        const num = String(i + 1).padStart(2, '0');
        return (
          <Fragment key={key}>
            <SectionSeparator
              command={sep.command}
              label={`${num} — ${sep.label}`}
              accentVar={sep.accentVar}
            />
            {bodies[key]}
          </Fragment>
        );
      })}
    </>
  );
}
