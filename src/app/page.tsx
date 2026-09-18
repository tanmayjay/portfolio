import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { SocialIcon } from '@/components/layout/social-icons';
import { HeroHeadline } from '@/components/public/hero-headline';
import { HomeSections, resolveSectionOrder } from '@/components/public/home-sections';
import { Terminal, type TerminalSequence } from '@/components/public/terminal';
import { AdminHint } from '@/components/admin/admin-hint';
import { buttonClassName } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getEducation } from '@/lib/data/education';
import { getExperiences } from '@/lib/data/experiences';
import { getNavigationItems } from '@/lib/data/navigation';
import { getSkillCategories } from '@/lib/data/skill-categories';
import { getSkillsForEntities } from '@/lib/data/entity-skills';
import type { Post } from '@/lib/data/posts';
import { getProfile } from '@/lib/data/profile';
import { getProducts } from '@/lib/data/products';
import { getProjects } from '@/lib/data/projects';
import { getServices } from '@/lib/data/services';
import { getSiteSettings } from '@/lib/data/site-settings';
import { getSkills } from '@/lib/data/skills';
import { SectionSeparator } from '@/components/layout/section-separator';
import { GitHubDashboard } from '@/components/public/github-dashboard';
import { SupportBanner } from '@/components/public/support-banner';

// ISR: public content revalidates without redeploy
export const revalidate = 60;

export default async function Home() {
  const [
    profile,
    experiences,
    education,
    skills,
    projects,
    services,
    products,
    siteSettings,
    navItems,
  ] = await Promise.all([
    getProfile(),
    getExperiences(),
    getEducation(),
    getSkills(),
    getProjects(),
    getServices(),
    getProducts(),
    getSiteSettings(),
    getNavigationItems(),
  ]);

  // Published posts for slider (M6 will expand to embla slider)
  let latestPosts: Post[] = [];
  let upvoteCounts = new Map<string, number>();
  let postTags = new Map<string, { id: string; name: string; slug: string }[]>();
  try {
    const { getPublishedPosts } = await import('@/lib/data/posts');
    latestPosts = await getPublishedPosts(4);
    const { getUpvoteCounts } = await import('@/lib/data/upvotes');
    upvoteCounts = await getUpvoteCounts(latestPosts.map((p) => p.id));
    const { getTagsForPosts } = await import('@/lib/data/post-taxonomies');
    postTags = await getTagsForPosts(latestPosts.map((p) => p.id));
  } catch {}

  // Skills attached to individual entries (never blocks the page).
  const [experienceSkills, educationSkills, projectSkills, serviceSkills, skillCategories] =
    await Promise.all([
      getSkillsForEntities(
        'experience',
        experiences.map((e) => e.id),
      ),
      getSkillsForEntities(
        'education',
        education.map((e) => e.id),
      ),
      getSkillsForEntities(
        'project',
        projects.map((p) => p.id),
      ),
      getSkillsForEntities(
        'service',
        services.map((s) => s.id),
      ),
      getSkillCategories(),
    ]);

  const profileName = profile?.name ?? 'Tanmay Kirtania';
  // Cover alt follows the DB SEO title (same string as the <title> tag).
  const coverAlt = siteSettings?.default_seo_title?.trim() || `${profileName} — Software Engineer`;
  const nickname = profile?.nickname?.trim() || null;
  const coverImageUrl =
    siteSettings?.show_cover === false ? null : siteSettings?.cover_image_url?.trim() || null;
  const profileHeadline = profile?.headline ?? 'Senior Software Engineer — WordPress & WooCommerce';

  const terminalPrompt = `${siteSettings?.terminal_user?.trim() || 'tanmay@dev'}:~$`;
  const showTerminal = siteSettings?.show_terminal !== false;

  const defaultTerminalSequences: TerminalSequence[] = [
    {
      cmd: 'whoami',
      out: nickname
        ? `${profileName} (${nickname}) — ${profileHeadline}`
        : `${profileName} — ${profileHeadline}`,
    },
    {
      cmd: 'cat focus.txt',
      out: 'WordPress, WooCommerce, plugin architecture',
    },
    { cmd: 'uptime --career', out: '6+ years, 1M+ sites served' },
    {
      cmd: 'git log --author=me -1',
      out: '"feat: ship to millions via OptinMonster" — 2 days ago',
    },
  ];

  const terminalSequences: TerminalSequence[] = (() => {
    const list: unknown = siteSettings?.terminal_commands;
    if (!Array.isArray(list)) return defaultTerminalSequences;
    const custom = list
      .filter(
        (r): r is { cmd: unknown; out: unknown } =>
          !!r && typeof r === 'object' && 'cmd' in r && 'out' in r,
      )
      .map((r) => ({
        cmd: typeof r.cmd === 'string' ? r.cmd.trim() : '',
        out: typeof r.out === 'string' ? r.out.trim() : '',
      }))
      .filter((r) => r.cmd && r.out)
      .slice(0, 8);
    return custom.length > 0 ? custom : defaultTerminalSequences;
  })();

  const heroLines = [
    profileHeadline,
    ...(() => {
      const custom = (siteSettings?.hero_quotes ?? [])
        .map((q) => q.trim())
        .filter(Boolean)
        .slice(0, 10);
      if (custom.length > 0) return custom;
      return [
        'I ship the fix, then write about what I got wrong first.',
        'Six years turning 3am pages into better architecture.',
      ];
    })(),
  ];

  // Middle homepage sections follow the header navigation order.
  const sectionOrder = resolveSectionOrder(navItems);

  // GitHub panel prefs — request-memoized, shared with the panel wrapper.
  const { getGitHubDisplaySettings, isGitHubSectionVisible } =
    await import('@/lib/data/github-display');
  const githubFields = await getGitHubDisplaySettings();
  const showGitHubSection = isGitHubSectionVisible(githubFields);

  return (
    <>
      {/* Hero — fixed viewport height (fills remaining screen). Content is clamped to that height.
          With cover: two-column grid, image fills height. Without cover: single column that
          uses the full container width (no vacant right area). */}
      <section className="relative flex h-[calc(100vh-88px)] max-h-[860px] min-h-[500px] flex-col overflow-hidden supports-[height:100dvh]:h-[calc(100dvh-88px)]">
        {coverImageUrl ? null : (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.035]"
              style={{
                backgroundImage:
                  'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                background:
                  'radial-gradient(700px circle at 50% 0%, rgba(62,207,118,0.09), transparent 72%)',
              }}
            />
          </>
        )}
        <Container className="relative flex min-h-0 flex-1 flex-col justify-center py-6 sm:py-8">
          <div
            className={
              coverImageUrl
                ? 'grid min-h-0 flex-1 items-center gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)]'
                : 'flex min-h-0 flex-1 items-center'
            }
          >
            <div
              className={
                coverImageUrl
                  ? 'flex min-h-0 max-w-[560px] flex-col justify-center py-2'
                  : 'flex min-h-0 w-full max-w-none flex-col justify-center py-2 lg:max-w-[760px]'
              }
            >
              {showTerminal && <Terminal sequences={terminalSequences} prompt={terminalPrompt} />}
              {nickname && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--green)_30%,transparent)] bg-[color-mix(in_srgb,var(--green)_8%,transparent)] px-3 py-1 font-mono text-[11px] tracking-wide text-green shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-green" aria-hidden />
                  Call me {nickname}
                </div>
              )}
              {/* Quotes live in their own reserved slot: min-h-[4lh] matches the
                  line-clamp-4 maximum, so rotations never change the column
                  height and terminal / badge / buttons / socials / cover stay
                  pinned. Shorter quotes leave whitespace inside the slot. */}
              <div className="mt-3 min-h-[4lh] font-display text-[clamp(32px,5.2vw,48px)] leading-[1.12]">
                <HeroHeadline
                  lines={heroLines}
                  className="line-clamp-4 font-display text-[clamp(32px,5.2vw,44px)] leading-[1.12] text-text"
                />
              </div>
              <p className="mt-4 max-w-[520px] line-clamp-3 text-[15px] leading-6 text-text-muted sm:mt-5 sm:text-[15.5px] sm:leading-7">
                {profile?.short_bio ??
                  'Building high-scale WordPress plugins and WooCommerce extensions at Awesome Motive. 5+ years shipping to millions of users.'}
              </p>
              <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">
                <Link href="#experience" className={buttonClassName({ variant: 'primary' })}>
                  View my work
                </Link>
                <Link href="/blog" className={buttonClassName({ variant: 'ghost' })}>
                  Read the blog
                </Link>
              </div>
              <div className="social-tips mt-8 flex flex-wrap gap-3 sm:mt-10">
                {profile?.github_url && (
                  <Link
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <SocialIcon name="github" size={16} />
                  </Link>
                )}
                {profile?.linkedin_url && (
                  <Link
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <SocialIcon name="linkedin" size={16} />
                  </Link>
                )}
                {profile?.twitter_url && (
                  <Link
                    href={profile.twitter_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <SocialIcon name="x" size={16} />
                  </Link>
                )}
                {profile?.email && (
                  <Link
                    href={`mailto:${profile.email}`}
                    aria-label="Email"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-4 w-4"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="M3 7l9 6 9-6" />
                    </svg>
                  </Link>
                )}
                {!profile?.github_url &&
                  !profile?.linkedin_url &&
                  !profile?.twitter_url &&
                  !profile?.email && (
                    <AdminHint text="No social links yet." href="/admin/profile" />
                  )}
              </div>
            </div>
            {coverImageUrl && (
              <div className="relative hidden min-h-0 self-stretch lg:block">
                <div className="absolute inset-0 overflow-hidden rounded-2xl lg:inset-y-4 lg:left-6 lg:right-0">
                  <Image
                    src={coverImageUrl}
                    alt={coverAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 566px, 0px"
                    className="h-full w-full object-cover object-[center_top]"
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(to right, transparent 0%, black 18%, black 100%)',
                      maskImage: 'linear-gradient(to right, transparent 0%, black 18%, black 100%)',
                    }}
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to right, var(--bg-base, #121214) 0%, transparent 20%)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Middle sections follow the header navigation order (admin → theme). */}
      <HomeSections
        profile={profile}
        experiences={experiences}
        education={education}
        skills={skills}
        projects={projects}
        services={services}
        products={products}
        latestPosts={latestPosts}
        upvoteCounts={upvoteCounts}
        tagsByPost={postTags}
        order={sectionOrder}
        entitySkills={{
          experience: experienceSkills,
          education: educationSkills,
          project: projectSkills,
          service: serviceSkills,
        }}
        skillCategories={skillCategories}
      />

      {showGitHubSection && (
        <>
          <SectionSeparator
            command="gh status --current"
            label="08 — NOW"
            accentVar="var(--text-faint)"
          />

          {/* Currently building — full-width GitHub.
              Kept behind Suspense so slow or request-specific data here can
              never drag the rest of the page out of static prerender. */}
          <section className="py-12">
            <Container>
              <div className="text-[13px] text-text-faint">Currently building</div>
              <div className="mt-4">
                <Suspense
                  fallback={
                    <div
                      aria-busy="true"
                      aria-label="Loading GitHub activity"
                      className="rounded-[16px] border border-border bg-bg-card p-4"
                    >
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <Skeleton className="mt-4 h-24 w-full" />
                    </div>
                  }
                >
                  <GitHubDashboard fields={githubFields} />
                </Suspense>
              </div>
            </Container>
          </section>
        </>
      )}

      <SectionSeparator
        command="echo 'let’s build'"
        label="09 — CONTACT"
        accentVar="var(--cta-green, var(--green))"
      />

      {/* CTA */}
      <section className="py-20">
        <Container>
          <div className="relative overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--green)_22%,var(--border))] bg-[color-mix(in_srgb,var(--green)_6%,var(--bg-card))] px-6 py-16 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm sm:px-12">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.05] [mask-image:radial-gradient(ellipse_65%_70%_at_50%_35%,black,transparent)]"
              style={{
                backgroundImage:
                  'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />

            <div className="relative">
              <div className="font-mono text-[12px] text-green">$ open ./contact</div>
              <h2 className="mx-auto mt-3 max-w-[520px] text-[30px]">
                Have something worth building — or just want to say hi?
              </h2>
              <p className="mx-auto mt-3 whitespace-pre text-text-muted max-sm:whitespace-normal">
                I take on a small number of consulting engagements each quarter.
              </p>
              <Link
                href="/contact"
                className={buttonClassName({ variant: 'primary', className: 'mt-7' })}
              >
                Get in touch
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <SupportBanner />
    </>
  );
}
