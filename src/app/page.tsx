import Image from 'next/image';
import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { HeroHeadline } from '@/components/public/hero-headline';
import { HomeSections, resolveSectionOrder } from '@/components/public/home-sections';
import { Terminal, type TerminalSequence } from '@/components/public/terminal';
import { AdminHint } from '@/components/admin/admin-hint';
import { buttonClassName } from '@/components/ui/button';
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
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-4 w-4"
                    >
                      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.1-.5 2V21" />
                    </svg>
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
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect width="4" height="12" x="2" y="9" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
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
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-3.5 w-3.5"
                    >
                      <path d="M4 4l16 16M20 4L4 20" />
                    </svg>
                  </Link>
                )}
                {profile?.facebook_url && (
                  <Link
                    href={profile.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </Link>
                )}
                {profile?.instagram_url && (
                  <Link
                    href={profile.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="0.5" />
                    </svg>
                  </Link>
                )}
                {profile?.youtube_url && (
                  <Link
                    href={profile.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3z" />
                    </svg>
                  </Link>
                )}
                {profile?.wordpress_url && (
                  <Link
                    href={profile.wordpress_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WordPress"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M7 8.5 10 16l2.5-5.5L15 16l3-7.5M4.5 9.5h3M16.5 9.5h3" />
                    </svg>
                  </Link>
                )}
                {profile?.medium_url && (
                  <Link
                    href={profile.medium_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Medium"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                      <path d="M4 7v10l4-1 4 1V7l-4-1-4 1zm9.5 9.5c-2 0-3.5-2-3.5-4.5S11.5 7.5 13.5 7.5s3.5 2 3.5 4.5-1.5 4.5-3.5 4.5zM20 15c-.8 0-1.5-1.3-1.5-3s.7-3 1.5-3 1.5 1.3 1.5 3-.7 3-1.5 3z" />
                    </svg>
                  </Link>
                )}
                {profile?.devto_url && (
                  <Link
                    href={profile.devto_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Dev.to"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised font-mono text-[11px] text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    DEV
                  </Link>
                )}
                {profile?.stackoverflow_url && (
                  <Link
                    href={profile.stackoverflow_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Stack Overflow"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M4 20h16M6 16l9.5-1 1-4.5L7 11.5 6 16zM8.5 11.5 16 5l2.5 3.5L11 15l-2.5-3.5zM15 3l4 2" />
                    </svg>
                  </Link>
                )}
                {profile?.dribbble_url && (
                  <Link
                    href={profile.dribbble_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Dribbble"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-4 w-4"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M19.1 5.5c-2 2.5-5 4-8.6 4.5M4 10c3.5 0 7 1 9.5 3.5M12 2c2 3 3.5 6.5 4 10" />
                    </svg>
                  </Link>
                )}
                {profile?.website_url && (
                  <Link
                    href={profile.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Website"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-raised text-text-faint transition-all hover:scale-110 hover:border-green/40 hover:bg-green/10 hover:text-green"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-4 w-4"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
                    </svg>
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
                  !profile?.website_url &&
                  !profile?.email &&
                  !profile?.facebook_url &&
                  !profile?.instagram_url && (
                    <AdminHint text="No social links yet." href="/admin/profile" />
                  )}
              </div>
            </div>
            {coverImageUrl && (
              <div className="relative hidden min-h-0 self-stretch lg:block" aria-hidden>
                <div className="absolute inset-0 overflow-hidden rounded-2xl lg:inset-y-4 lg:left-6 lg:right-0">
                  <Image
                    src={coverImageUrl}
                    alt=""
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

          {/* Currently building — full-width GitHub */}
          <section className="py-12">
            <Container>
              <div className="text-[13px] text-text-faint">Currently building</div>
              <div className="mt-4">
                <GitHubDashboard fields={githubFields} />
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
