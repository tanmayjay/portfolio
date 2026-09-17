import Image from 'next/image';
import Link from 'next/link';

import { languageColor, type GitHubEvent } from '@/lib/github';

import type { GitHubDashboardData } from '@/lib/data/github-dashboard';
import type { GitHubDisplaySettings } from '@/lib/data/github-display';

import { ContributionHeatmap } from './contribution-heatmap';

function timeAgo(iso: string): string {
  const d = new Date(iso).getTime();
  if (Number.isNaN(d)) return '';
  const s = Math.floor((Date.now() - d) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function eventLabel(e: GitHubEvent): {
  verb: string;
  detail: string | null;
} {
  const repoShort = e.repo.name.split('/').pop() ?? e.repo.name;
  switch (e.type) {
    case 'PushEvent': {
      const n = e.payload.commits?.length ?? 0;
      return { verb: `pushed ${n || ''} commit${n === 1 ? '' : 's'} to`, detail: repoShort };
    }
    case 'CreateEvent':
      return {
        verb: `created ${e.payload.ref_type ?? 'repo'}`,
        detail: e.payload.ref ?? repoShort,
      };
    case 'WatchEvent':
      return { verb: 'starred', detail: repoShort };
    case 'ForkEvent':
      return { verb: 'forked', detail: e.payload.forkee?.full_name ?? repoShort };
    case 'PullRequestEvent':
      return { verb: `${e.payload.action ?? 'opened'} PR in`, detail: repoShort };
    case 'IssuesEvent':
      return { verb: `${e.payload.action ?? 'opened'} issue in`, detail: repoShort };
    case 'PublicEvent':
      return { verb: 'open-sourced', detail: repoShort };
    default:
      return { verb: e.type.replace(/Event$/, '').toLowerCase(), detail: repoShort };
  }
}

function eventDot(type: string): string {
  if (type === 'PushEvent') return 'bg-green';
  if (type === 'WatchEvent') return 'bg-[#f1e05a]';
  if (type === 'PullRequestEvent') return 'bg-[#58a6ff]';
  if (type === 'CreateEvent') return 'bg-[#bc8cff]';
  return 'bg-text-faint';
}

type RepoCard = {
  key: string;
  name: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
  pinned?: boolean;
  isPrivate?: boolean;
};

function RepoCardView({ r }: { r: RepoCard }) {
  return (
    <a
      href={r.htmlUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group/card relative flex flex-col overflow-hidden rounded-[12px] border border-border bg-bg-raised p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--green)_18%,var(--border))] hover:shadow-[0_6px_24px_rgba(0,0,0,0.22)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          background:
            'radial-gradient(420px circle at 0% 0%, color-mix(in srgb, var(--green) 7%, transparent), transparent 58%)',
        }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <span className="line-clamp-1 font-mono text-[13px] font-medium text-text group-hover/card:text-green">
          {r.name}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {r.isPrivate && (
            <span className="rounded-full border border-border bg-bg-card px-1.5 py-px font-mono text-[9.5px] uppercase tracking-wide text-text-faint">
              private
            </span>
          )}
          {r.pinned && (
            <span className="rounded-full border border-green/30 bg-green/[0.08] px-1.5 py-px font-mono text-[9.5px] uppercase tracking-wide text-green">
              pinned
            </span>
          )}
          <span
            aria-hidden
            className="text-text-faint transition-transform group-hover/card:translate-x-0.5"
          >
            ↗
          </span>
        </span>
      </div>
      <p className="relative mt-1.5 line-clamp-2 min-h-[36px] text-[12.5px] leading-5 text-text-muted">
        {r.description ?? 'No description yet.'}
      </p>
      <div className="relative mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3 font-mono text-[11px] text-text-faint">
        {r.language && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: languageColor(r.language) }}
              aria-hidden
            />
            {r.language}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="h-3.5 w-3.5"
          >
            <path d="M12 2l2.5 6.5H21l-5.2 3.8 2 6.2L12 14.8 6.2 18.5l2-6.2L3 8.5h6.5z" />
          </svg>
          {r.stars}
        </span>
        <span className="inline-flex items-center gap-1">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="h-3.5 w-3.5"
          >
            <path d="M7 7h6a3 3 0 0 1 3 3v6M17 17H7a3 3 0 0 1-3-3V8M9 21l-3-3 3-3M15 3l3 3-3 3" />
          </svg>
          {r.forks}
        </span>
        <span className="ml-auto">{timeAgo(r.updatedAt)}</span>
      </div>
    </a>
  );
}

/**
 * Pure presentational panel — same markup as the homepage section.
 * `fields` gates each block; safe to render in client components
 * (admin instant preview) since it takes data as props.
 */
export function GitHubPanel({
  data,
  fields,
}: {
  data: GitHubDashboardData;
  fields: GitHubDisplaySettings;
}) {
  const {
    user,
    mode,
    pinned,
    recent,
    top,
    languages,
    events,
    contributions,
    yearly,
    totalStars,
    pullRequests,
  } = data;

  const pinnedCards: RepoCard[] = pinned.map((r) => ({
    key: r.fullName,
    name: r.name,
    description: r.description,
    htmlUrl: r.htmlUrl,
    language: r.language,
    stars: r.stargazersCount,
    forks: r.forksCount,
    updatedAt: r.updatedAt,
    pinned: true,
    isPrivate: r.isPrivate,
  }));

  const recentCards: RepoCard[] = recent.map((r) => ({
    key: String(r.id),
    name: r.name,
    description: r.description,
    htmlUrl: r.html_url,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    updatedAt: r.created_at || r.updated_at,
    isPrivate: r.private,
  }));

  const topCards: RepoCard[] = top.map((r) => ({
    key: String(r.id),
    name: r.name,
    description: r.description,
    htmlUrl: r.html_url,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    updatedAt: r.updated_at,
    isPrivate: r.private,
  }));

  const shownRepos: RepoCard[] =
    mode === 'connected'
      ? [...pinnedCards, ...recentCards, ...topCards]
      : [...recentCards, ...topCards];

  const pinnedStars = pinnedCards.reduce((a, r) => a + r.stars, 0);
  const totalForks = shownRepos.reduce((a, r) => a + r.forks, 0);

  // Collapse to a single column when one side has nothing to show.
  const showLeft =
    mode === 'connected'
      ? fields.show_pinned || fields.show_recent || fields.show_top
      : fields.show_recent || fields.show_top;
  const showRight = fields.show_languages || fields.show_pull_requests || fields.show_activity;

  return (
    <div className="group/gh relative overflow-hidden rounded-[16px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      {/* ambient glow + grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 h-[420px] w-[420px] rounded-full opacity-[0.08] blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--green) 0%, transparent 70%)' }}
      />

      {/* header */}
      <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex gap-4">
          <Image
            src={user.avatar_url}
            alt={`${user.login} avatar`}
            width={96}
            height={96}
            sizes="48px"
            className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="shrink-0 whitespace-nowrap font-display text-[17px] leading-tight text-text">
                {user.name ?? user.login}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-green/30 bg-green/[0.08] px-2 py-0.5 font-mono text-[10px] tracking-wide text-green">
                <span
                  className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-green"
                  aria-hidden
                />
                building in public
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-text-faint">
              <span className="shrink-0">@{user.login}</span>
              <span className="h-1 w-1 shrink-0 rounded-full bg-border" aria-hidden />
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 break-all text-text-muted transition-colors hover:text-text hover:underline"
              >
                github.com/{user.login} <span aria-hidden>↗</span>
              </a>
            </div>
            {user.bio && (
              <p className="mt-2 max-w-[560px] text-[13px] leading-5 text-text-muted">{user.bio}</p>
            )}
          </div>
        </div>

        <Link
          href={user.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 self-end rounded-full border border-border bg-bg-raised px-3.5 py-1.5 font-mono text-xs text-text-muted transition-colors hover:border-green/30 hover:bg-green/10 hover:text-green sm:ml-auto sm:self-start"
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
          View profile
        </Link>
      </div>

      {/* stats strip */}
      <div className="relative grid grid-cols-2 gap-3 px-5 pb-5 sm:grid-cols-4 sm:px-6">
        {[
          { k: 'Repos', v: String(user.public_repos), sub: 'public' },
          {
            k: 'Stars',
            v: String(totalStars),
            sub: `${pinnedStars} on ${mode === 'connected' ? 'pinned' : 'shown'}`,
          },
          {
            k: 'Contributions',
            v: contributions ? String(contributions.totalContributions) : String(user.followers),
            sub: contributions ? 'last year' : 'followers',
          },
          {
            k: 'Day streak',
            v: contributions ? String(contributions.currentStreak) : String(totalForks),
            sub: contributions ? 'and counting' : 'forks on shown',
          },
        ].map((s) => (
          <div
            key={s.k}
            className="group/stat relative overflow-hidden rounded-[12px] border border-border bg-bg-raised p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-colors hover:border-[color-mix(in_srgb,var(--green)_16%,var(--border))]"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/stat:opacity-100"
              style={{
                background:
                  'radial-gradient(300px circle at 0% 0%, color-mix(in srgb, var(--green) 7%, transparent), transparent 60%)',
              }}
            />
            <div className="relative font-mono text-[11px] uppercase tracking-wide text-text-faint">
              {s.k}
            </div>
            <div className="relative mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-[22px] leading-none text-text">{s.v}</span>
              <span className="font-mono text-[11px] text-text-faint">{s.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {fields.show_heatmap && contributions && (
        <div className="relative px-5 pb-5 sm:px-6">
          <ContributionHeatmap
            yearly={yearly}
            fallbackTotal={contributions.totalContributions}
            fallbackWeeks={contributions.weeks}
          />
        </div>
      )}

      {/* main */}
      <div
        className={`relative grid gap-5 px-5 pb-5 sm:px-6 ${showLeft && showRight ? 'lg:grid-cols-[1.65fr_0.95fr]' : ''}`}
      >
        {/* left: repos */}
        {showLeft && (
          <div>
            {mode === 'connected' ? (
              <>
                {fields.show_pinned && (
                  <>
                    <div className="flex items-baseline justify-between">
                      <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                        Pinned repositories
                      </div>
                      <Link
                        href={`${user.html_url}?tab=repositories`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View all repositories on GitHub"
                        className="font-mono text-[11px] text-text-faint transition-colors hover:text-text hover:underline"
                      >
                        View all →
                      </Link>
                    </div>
                    {pinnedCards.length > 0 ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {pinnedCards.map((r) => (
                          <RepoCardView key={r.key} r={r} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 rounded-[10px] border border-dashed border-border bg-bg-raised p-4 text-sm text-text-faint">
                        Repos will appear once GitHub is reachable.
                      </div>
                    )}
                  </>
                )}
                {fields.show_recent && (
                  <>
                    <div className="mt-6 flex items-baseline justify-between">
                      <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                        Recently created
                      </div>
                      <Link
                        href={`${user.html_url}?tab=repositories`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View all repositories on GitHub"
                        className="font-mono text-[11px] text-text-faint transition-colors hover:text-text hover:underline"
                      >
                        View all →
                      </Link>
                    </div>
                    {recentCards.length > 0 ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {recentCards.map((r) => (
                          <RepoCardView key={r.key} r={r} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 rounded-[10px] border border-dashed border-border bg-bg-raised p-4 text-sm text-text-faint">
                        Repos will appear once GitHub is reachable.
                      </div>
                    )}
                  </>
                )}
                {fields.show_top && (
                  <>
                    <div className="mt-6 flex items-baseline justify-between">
                      <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                        Most starred
                      </div>
                      <Link
                        href={`${user.html_url}?tab=repositories&q=&type=&language=&sort=stargazers`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View most-starred repositories on GitHub"
                        className="font-mono text-[11px] text-text-faint transition-colors hover:text-text hover:underline"
                      >
                        View all →
                      </Link>
                    </div>
                    {topCards.length > 0 ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {topCards.map((r) => (
                          <RepoCardView key={r.key} r={r} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 rounded-[10px] border border-dashed border-border bg-bg-raised p-4 text-sm text-text-faint">
                        Starred repos will appear here.
                      </div>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                {fields.show_recent && (
                  <>
                    <div className="flex items-baseline justify-between">
                      <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                        Recently created
                      </div>
                      <Link
                        href={`${user.html_url}?tab=repositories`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View all repositories on GitHub"
                        className="font-mono text-[11px] text-text-faint transition-colors hover:text-text hover:underline"
                      >
                        View all →
                      </Link>
                    </div>
                    {recentCards.length > 0 ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {recentCards.map((r) => (
                          <RepoCardView key={r.key} r={r} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 rounded-[10px] border border-dashed border-border bg-bg-raised p-4 text-sm text-text-faint">
                        Repos will appear once GitHub is reachable.
                      </div>
                    )}
                  </>
                )}
                {fields.show_top && (
                  <>
                    <div className="mt-5 flex items-baseline justify-between">
                      <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                        Most starred
                      </div>
                      <Link
                        href={`${user.html_url}?tab=repositories&q=&type=&language=&sort=stargazers`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View most-starred repositories on GitHub"
                        className="font-mono text-[11px] text-text-faint transition-colors hover:text-text hover:underline"
                      >
                        View all →
                      </Link>
                    </div>
                    {topCards.length > 0 ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {topCards.map((r) => (
                          <RepoCardView key={r.key} r={r} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 rounded-[10px] border border-dashed border-border bg-bg-raised p-4 text-sm text-text-faint">
                        Starred repos will appear here.
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* right: languages + activity */}
        {showRight && (
          <div className="flex flex-col gap-5">
            {/* languages */}
            {fields.show_languages && (
              <div className="rounded-[12px] border border-border bg-bg-raised p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
                <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                  Languages
                </div>
                {languages.length > 0 ? (
                  <>
                    <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-bg-card">
                      {languages.map((l) => (
                        <span
                          key={l.language}
                          title={`${l.language} ${l.percent}%`}
                          style={{ width: `${l.percent}%`, background: l.color }}
                        />
                      ))}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {languages.map((l) => (
                        <span
                          key={l.language}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-text-muted"
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ background: l.color }}
                            aria-hidden
                          />
                          <span className="truncate">{l.language}</span>
                          <span className="text-text-faint">{l.percent}%</span>
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="mt-3 text-xs text-text-faint">No language data yet.</div>
                )}
              </div>
            )}

            {fields.show_pull_requests && pullRequests.length > 0 && (
              <div className="rounded-[12px] border border-border bg-bg-raised p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
                <div className="flex items-baseline justify-between">
                  <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                    Recent pull requests
                  </div>
                  <span className="font-mono text-[11px] text-text-faint">merged</span>
                </div>
                <ol className="relative mt-3 space-y-0">
                  <div
                    className="pointer-events-none absolute bottom-2 left-[5px] top-2 w-px bg-border"
                    aria-hidden
                  />
                  {pullRequests.slice(0, 4).map((pr) => (
                    <li key={pr.id} className="relative flex gap-3 py-2.5 pl-0">
                      <span
                        className="mt-1.5 h-[9px] w-[9px] shrink-0 rounded-full bg-[#58a6ff] shadow-[0_0_0_3px_color-mix(in_srgb,var(--bg-raised)_100%,transparent)]"
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <a
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="line-clamp-2 text-[12.5px] leading-5 text-text hover:text-green hover:underline"
                        >
                          {pr.title}
                        </a>
                        <div className="mt-0.5 font-mono text-[11px] text-text-faint">
                          {pr.repository} #{pr.number} · {timeAgo(pr.updatedAt)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link
                  href={`${user.html_url}?tab=overview`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex font-mono text-[11px] text-text-faint transition-colors hover:text-text hover:underline"
                >
                  View on GitHub →
                </Link>
              </div>
            )}

            {fields.show_activity && (
              <div className="rounded-[12px] border border-border bg-bg-raised p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
                <div className="flex items-baseline justify-between">
                  <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
                    Recent activity
                  </div>
                  <span className="font-mono text-[11px] text-text-faint">public</span>
                </div>
                {events.length > 0 ? (
                  <ol className="relative mt-3 space-y-0">
                    <div
                      className="pointer-events-none absolute bottom-2 left-[5px] top-2 w-px bg-border"
                      aria-hidden
                    />
                    {events.slice(0, 6).map((e) => {
                      const { verb, detail } = eventLabel(e);
                      return (
                        <li key={e.id} className="relative flex gap-3 py-2.5 pl-0">
                          <span
                            className={`mt-1.5 h-[9px] w-[9px] shrink-0 rounded-full ${eventDot(e.type)} shadow-[0_0_0_3px_color-mix(in_srgb,var(--bg-raised)_100%,transparent)]`}
                            aria-hidden
                          />
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-2 text-[12.5px] leading-5 text-text-muted">
                              <span className="text-text">{verb}</span>{' '}
                              {detail && (
                                <span className="font-mono text-[12px] text-green">{detail}</span>
                              )}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-text-faint">
                              {e.repo.name} · {timeAgo(e.created_at)}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <div className="mt-3 text-xs text-text-faint">No recent public activity.</div>
                )}
                <Link
                  href={`${user.html_url}?tab=overview`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex font-mono text-[11px] text-text-faint transition-colors hover:text-text hover:underline"
                >
                  View on GitHub →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="relative flex items-center justify-between gap-3 border-t border-border bg-bg-raised/60 px-5 py-3 font-mono text-[11px] text-text-faint sm:px-6">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-green" aria-hidden /> Updated hourly · cached
        </span>
        <span className="hidden sm:inline">github.com/{user.login}</span>
      </div>
    </div>
  );
}
