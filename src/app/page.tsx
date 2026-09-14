import Link from 'next/link';

import { Container } from '@/components/layout/container';
import { HeroHeadline } from '@/components/public/hero-headline';
import { OrgLogo } from '@/components/public/org-logo';
import { Terminal, type TerminalSequence } from '@/components/public/terminal';
import { AdminHint } from '@/components/admin/admin-hint';
import { Button } from '@/components/ui/button';
import { getEducation } from '@/lib/data/education';
import { getExperiences } from '@/lib/data/experiences';
import type { Post } from '@/lib/data/posts';
import { getProfile } from '@/lib/data/profile';
import { getProjects } from '@/lib/data/projects';
import { getServices } from '@/lib/data/services';
import { getSiteSettings } from '@/lib/data/site-settings';
import { getSkills, groupSkillsByCategory } from '@/lib/data/skills';
import { SectionSeparator } from '@/components/layout/section-separator';
import { GitHubWidget } from '@/components/public/github-widget';

// ISR: public content revalidates without redeploy
export const revalidate = 60;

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

const CATEGORY_LABELS: Record<string, string> = {
  languages: 'Languages',
  frontend: 'Frontend',
  backend: 'Backend',
  frameworks: 'Frameworks',
  databases: 'Databases',
  devops: 'DevOps',
  ai: 'AI',
  tools: 'Tools',
  other: 'Other',
};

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
  featured = false,
}: {
  skill: {
    name: string;
    category: string;
    icon: string | null;
    description?: string | null;
    years_experience: number | null;
  };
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
        <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-[260px] -translate-x-1/2 rounded-lg border border-border bg-[#0e0e11] p-3 text-left shadow-xl group-hover:block group-focus-within:block">
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-text-faint">
            <SkillIcon icon={skill.icon} name={skill.name} />
            {CATEGORY_LABELS[skill.category] ?? skill.category}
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
            className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 border-b border-r border-border bg-[#0e0e11]"
            aria-hidden
          />
        </span>
      )}
    </span>
  );
}

export default async function Home() {
  const [profile, experiences, education, skills, projects, services, siteSettings] =
    await Promise.all([
      getProfile(),
      getExperiences(),
      getEducation(),
      getSkills(),
      getProjects(),
      getServices(),
      getSiteSettings(),
    ]);

  // Published posts for slider (M6 will expand to embla slider)
  let latestPosts: Post[] = [];
  try {
    const { getPublishedPosts } = await import('@/lib/data/posts');
    latestPosts = await getPublishedPosts(4);
  } catch {}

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

  const groupedSkills = groupSkillsByCategory(skills);
  const hasGroupedSkills = Object.keys(groupedSkills).length > 0;
  const featuredSkills = skills.filter((s) => s.is_featured).slice(0, 12);
  const restGroupedSkills: typeof groupedSkills = Object.fromEntries(
    Object.entries(groupedSkills)
      .map(([cat, list]) => [cat, list.filter((s) => !s.is_featured)] as const)
      .filter(([, list]) => list.length > 0),
  );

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
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-green/20 bg-green/[0.08] px-3 py-1 font-mono text-[11px] tracking-wide text-green">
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
              <p className="mt-3 max-w-[520px] line-clamp-3 text-[15px] leading-6 text-text-muted sm:text-[15.5px] sm:leading-7">
                {profile?.short_bio ??
                  'Building high-scale WordPress plugins and WooCommerce extensions at Awesome Motive. 5+ years shipping to millions of users.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="#experience">
                  <Button variant="primary">View my work</Button>
                </Link>
                <Link href="/blog">
                  <Button variant="ghost">Read the blog</Button>
                </Link>
              </div>
              <div className="social-tips mt-5 flex flex-wrap gap-3">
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImageUrl}
                    alt=""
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

      <SectionSeparator command="cat about.md" label="01 — ABOUT" accentVar="var(--accent-about)" />

      {/* About */}
      <section id="about" className="py-[88px]">
        <Container>
          <div className="text-[13px] text-[var(--accent-about)]">About</div>
          <div className="mt-2 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="text-[28px] leading-tight">
                Backend-leaning, but I ship the whole stack.
              </h2>
              <p className="mt-4 max-w-[520px] text-text-muted leading-7">
                {profile?.bio ??
                  'Currently Senior Software Engineer at Awesome Motive (OptinMonster & WPForms). Previously Tech Lead for WP ERP — an HRM, CRM & Accounting ERP powering 10k+ businesses.'}
              </p>
              {profile?.location && (
                <p className="mt-3 text-[13px] text-text-faint">{profile.location}</p>
              )}
            </div>
            {hasGroupedSkills && (
              <div>
                <p className="text-[12.5px] text-text-faint">Core stack</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills
                    .filter((s) => s.is_featured)
                    .slice(0, 12)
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
          </div>
        </Container>
      </section>

      <SectionSeparator
        command="history --experience"
        label="02 — EXPERIENCE"
        accentVar="var(--accent-experience)"
      />

      {/* Experience — timeline */}
      {experiences.length > 0 && (
        <section id="experience" className="py-[88px]">
          <Container>
            <div className="text-[13px] text-[var(--accent-experience)]">Experience</div>
            <h2 className="mt-2 text-[28px]">Where I&apos;ve worked</h2>
            <div className="mt-10 relative pl-6">
              <div
                className="pointer-events-none absolute bottom-1.5 left-[5px] top-1.5 w-px bg-border"
                aria-hidden
              />
              {experiences.map((exp) => (
                <div key={exp.id} className="relative pb-9 last:pb-0">
                  <div
                    className="absolute -left-6 top-[5px] h-[9px] w-[9px] rounded-full bg-[var(--accent-experience)]"
                    aria-hidden
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h3 className="font-display text-[17px] text-text">{exp.position}</h3>
                    <span className="font-mono text-[12.5px] text-text-faint whitespace-nowrap">
                      {formatPeriod(exp.start_date, exp.end_date, exp.is_current)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2.5 text-[13.5px] text-[var(--accent-experience)]">
                    <OrgLogo src={exp.company_logo_url} name={exp.company} variant="company" />
                    <span>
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
                      {exp.location && <span className="text-text-faint"> · {exp.location}</span>}
                    </span>
                  </div>
                  {exp.summary && (
                    <p className="mt-2.5 max-w-[640px] text-[14px] leading-6 text-text-muted">
                      {exp.summary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      <SectionSeparator
        command="ls ./projects"
        label="03 — PROJECTS"
        accentVar="var(--text-faint)"
      />

      {/* Projects — always visible per precedence About→Experience→Projects→Skills */}
      <section id="projects" className="py-[88px]">
        <Container>
          <div className="text-[13px] text-text-faint">Projects</div>
          <h2 className="mt-2 text-[28px]">Selected work</h2>
          {projects.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <Link
                  key={p.id}
                  href={`/projects/${p.slug}`}
                  className="group rounded-[10px] border border-border bg-bg-card overflow-hidden hover:border-text-faint transition-colors"
                >
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image_url}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[140px] w-full object-cover"
                    />
                  ) : (
                    <div className="h-[140px] w-full bg-gradient-to-br from-[rgba(255,255,255,0.06)] to-bg-raised" />
                  )}
                  <div className="p-5">
                    <div className="font-display text-[16px] text-text group-hover:text-white transition-colors">
                      {p.title}
                    </div>
                    {p.short_description && (
                      <div className="mt-1.5 line-clamp-2 text-[13.5px] text-text-muted">
                        {p.short_description}
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2 text-[12px] font-mono text-text-faint">
                      {p.github_url && <span>GitHub →</span>}
                      {p.live_url && <span>Live →</span>}
                      {(p as unknown as { project_url?: string | null }).project_url && (
                        <span>Link →</span>
                      )}
                    </div>
                    {(p as unknown as { associated_with?: string | null }).associated_with && (
                      <div className="mt-2 text-xs text-text-faint">
                        via {(p as unknown as { associated_with?: string }).associated_with}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <AdminHint text="Projects will appear here once added." href="/admin/projects" />
          )}
        </Container>
      </section>

      <SectionSeparator
        command="ls ./education --skills"
        label="04 — QUALIFICATIONS & SKILLS"
        accentVar="var(--text-faint)"
      />

      {/* Education (timeline) + Skills (featured strip + category cards) */}
      <section id="qualifications" className="py-[88px]">
        <Container>
          <div>
            {education.length > 0 && (
              <div>
                <div className="text-[13px] text-text-faint">Qualifications</div>
                <h2 className="mt-2 text-[28px]">Education</h2>
                <div className="relative mt-8 max-w-[760px] pl-6">
                  <div
                    className="pointer-events-none absolute bottom-1.5 left-[5px] top-1.5 w-px bg-border"
                    aria-hidden
                  />
                  {education.map((edu) => (
                    <div key={edu.id} className="relative pb-8 last:pb-0">
                      <div
                        className="absolute -left-6 top-[7px] h-[9px] w-[9px] rounded-full bg-text-faint"
                        aria-hidden
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="flex items-center gap-2.5 font-display text-[16px] text-text">
                          <OrgLogo
                            src={edu.logo_url}
                            name={edu.institution}
                            variant="institution"
                          />
                          <LinkedName name={edu.institution} url={edu.institution_url} />
                        </h3>
                        <span className="whitespace-nowrap font-mono text-[12px] text-text-faint">
                          {formatPeriod(edu.start_date, edu.end_date)}
                        </span>
                      </div>
                      <div className="mt-1 text-[13.5px] text-text-muted">
                        {edu.degree}
                        {edu.field ? ` · ${edu.field}` : ''}
                        {edu.location && <span className="text-text-faint"> · {edu.location}</span>}
                      </div>
                      {edu.description && (
                        <p className="mt-2 max-w-[640px] text-[13px] leading-6 text-text-muted">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hasGroupedSkills && (
              <div id="skills" className={education.length > 0 ? 'mt-16' : ''}>
                <div className="text-[13px] text-text-faint">Skills</div>
                <h2 className="mt-2 text-[28px]">Toolbox</h2>
                {featuredSkills.length > 0 && (
                  <div className="mt-6">
                    <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                      Go-to stack
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {featuredSkills.map((s) => (
                        <SkillPill key={s.id} skill={s} featured />
                      ))}
                    </div>
                  </div>
                )}
                {Object.keys(restGroupedSkills).length > 0 && (
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(restGroupedSkills)
                      .sort(([a], [b]) => a.localeCompare(b))
                      .map(([cat, list]) => (
                        <div
                          key={cat}
                          className="rounded-[10px] border border-border bg-bg-card p-5 transition-colors hover:border-text-faint"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="font-mono text-[11px] uppercase tracking-wide text-text-muted">
                              {CATEGORY_LABELS[cat] ?? cat}
                            </div>
                            <div className="font-mono text-[11px] text-text-faint">
                              {list.length}
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {list.map((s) => (
                              <SkillPill key={s.id} skill={s} />
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
            {education.length === 0 && !hasGroupedSkills && (
              <AdminHint
                text="Education and skills will appear here once added."
                href="/admin/education"
              />
            )}
          </div>
        </Container>
      </section>

      <SectionSeparator
        command="cat services.txt"
        label="05 — SERVICES"
        accentVar="var(--accent-services)"
      />

      {/* Services — always visible per precedence */}
      <section id="services" className="py-[88px]">
        <Container>
          <div className="text-[13px] text-[var(--accent-services)]">Services</div>
          <h2 className="mt-2 text-[28px]">How I can help</h2>
          {services.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <Link
                  key={s.id}
                  href={`/services/${s.slug}`}
                  className="group overflow-hidden rounded-[10px] border border-border bg-bg-card transition-colors hover:border-text-faint"
                  style={{ borderTop: '2px solid var(--accent-services)' }}
                >
                  {s.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.image_url}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[160px] w-full object-cover"
                    />
                  ) : (
                    <div className="h-[160px] w-full bg-gradient-to-br from-[rgba(108,142,224,0.18)] to-bg-raised" />
                  )}
                  <div className="p-6">
                    <h3 className="font-display text-[16.5px] text-text group-hover:text-white transition-colors">
                      {s.title}
                    </h3>
                    {s.description && (
                      <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-[13.5px] leading-6 text-text-muted">
                        {s.description}
                      </p>
                    )}
                    <span className="mt-4 inline-flex text-[13px] text-[var(--accent-services)] group-hover:underline">
                      View details →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <AdminHint text="Services will appear here once added." href="/admin/services" />
          )}
        </Container>
      </section>

      {latestPosts.length > 0 && (
        <SectionSeparator
          command="tail -n 3 ./blog"
          label="06 — WRITING"
          accentVar="var(--accent-blog)"
        />
      )}

      {/* Blog preview — DB-driven */}
      {latestPosts.length > 0 && (
        <section id="blog" className="py-[88px]">
          <Container>
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[13px] text-[var(--accent-blog)]">Writing</div>
                <h2 className="mt-2 text-[28px]">From the blog</h2>
              </div>
              <Link href="/blog" className="text-sm text-text-muted hover:text-text">
                View all →
              </Link>
            </div>
            <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
              {latestPosts.map((post: Post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="flex w-[300px] shrink-0 flex-col rounded-[10px] border border-border bg-bg-card overflow-hidden hover:border-text-faint transition-colors"
                >
                  {post.featured_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.featured_image_url}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[140px] w-full object-cover"
                    />
                  ) : (
                    <div className="h-[140px] w-full bg-gradient-to-br from-[rgba(95,184,201,0.18)] to-bg-raised" />
                  )}
                  <div className="p-5">
                    <div className="font-display text-[15.5px] leading-snug text-text line-clamp-2">
                      {post.title}
                    </div>
                    {post.excerpt && (
                      <div className="mt-2 line-clamp-2 text-[13.5px] text-text-muted">
                        {post.excerpt}
                      </div>
                    )}
                    {post.published_at && (
                      <div className="mt-3 font-mono text-[11.5px] text-text-faint">
                        {new Date(post.published_at).toLocaleDateString('en-US', {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      <SectionSeparator
        command="gh status --current"
        label="07 — NOW"
        accentVar="var(--text-faint)"
      />

      {/* GitHub — never blocks, revalidate 3600, timeout 4s */}
      <section className="py-12">
        <Container>
          <div className="text-[13px] text-text-faint">Currently building</div>
          <div className="mt-4 max-w-[520px]">
            <GitHubWidget />
          </div>
        </Container>
      </section>

      <SectionSeparator
        command="echo 'let’s build'"
        label="08 — CONTACT"
        accentVar="var(--cta-green, var(--green))"
      />

      {/* CTA */}
      <section className="bg-bg-raised py-20 text-center">
        <Container>
          <h2 className="mx-auto max-w-[520px] text-[30px]">Have something worth building?</h2>
          <p className="mx-auto mt-3 max-w-md text-text-muted">
            I take on a small number of consulting engagements each quarter.
          </p>
          <Link href="/contact" className="mt-7 inline-block">
            <Button variant="primary">Get in touch</Button>
          </Link>
        </Container>
      </section>
    </>
  );
}
