import { cache } from 'react';

import { createStaticClient } from '@/lib/supabase/static';

import type { GitHubDashboardData } from './github-dashboard';

export const GITHUB_DISPLAY_KEYS = [
  'show_section',
  'show_pinned',
  'show_recent',
  'show_top',
  'show_heatmap',
  'show_languages',
  'show_pull_requests',
  'show_activity',
] as const;

export type GitHubDisplayKey = (typeof GITHUB_DISPLAY_KEYS)[number];

/** Per-block toggles — `show_section` is the master switch for the panel. */
export type GitHubBlockKey = Exclude<GitHubDisplayKey, 'show_section'>;

export const GITHUB_BLOCKS: { key: GitHubBlockKey; label: string; hint: string }[] = [
  { key: 'show_pinned', label: 'Pinned repositories', hint: 'GraphQL pinned repos (connected mode)' },
  { key: 'show_recent', label: 'Recently created', hint: 'Newest public repositories' },
  { key: 'show_top', label: 'Most starred', hint: 'Top repositories by stars' },
  { key: 'show_heatmap', label: 'Contribution heatmap', hint: 'Yearly activity grid' },
  { key: 'show_languages', label: 'Languages', hint: 'Aggregated language breakdown' },
  { key: 'show_pull_requests', label: 'Recent pull requests', hint: 'Merged PRs (connected mode)' },
  { key: 'show_activity', label: 'Recent activity', hint: 'Public event timeline' },
];

export type GitHubDisplaySettings = Record<GitHubDisplayKey, boolean>;

export const DEFAULT_GITHUB_DISPLAY: GitHubDisplaySettings = {
  show_section: true,
  show_pinned: true,
  show_recent: true,
  show_top: true,
  show_heatmap: true,
  show_languages: true,
  show_pull_requests: true,
  show_activity: true,
};

/**
 * Singleton reader — missing row means defaults (show everything).
 * Request-memoized so the homepage section gate and the panel wrapper
 * share one query.
 */
export const getGitHubDisplaySettings = cache(async (): Promise<GitHubDisplaySettings> => {
  try {
    const supabase = createStaticClient();
    const { data, error } = await supabase
      .from('github_display_settings')
      .select(
        'show_section, show_pinned, show_recent, show_top, show_heatmap, show_languages, show_pull_requests, show_activity',
      )
      .limit(1)
      .maybeSingle();
    if (error || !data) return DEFAULT_GITHUB_DISPLAY;
    return { ...DEFAULT_GITHUB_DISPLAY, ...data };
  } catch {
    return DEFAULT_GITHUB_DISPLAY;
  }
});

/** Homepage renders the section only with the master switch on + a block visible. */
export function isGitHubSectionVisible(settings: GitHubDisplaySettings): boolean {
  if (!settings.show_section) return false;
  return GITHUB_BLOCKS.some(({ key }) => settings[key]);
}

/**
 * Deterministic sample data for the admin instant preview.
 * Used only when the live GitHub API is unreachable there.
 */
export function githubDisplayFixture(): GitHubDashboardData {
  const repo = (id: number, name: string, language: string | null, stars: number) => ({
    id,
    name,
    full_name: `tanmayjay/${name}`,
    html_url: `https://github.com/tanmayjay/${name}`,
    description: `Sample description for ${name} — preview only.`,
    language,
    languages_url: `https://api.github.com/repos/tanmayjay/${name}/languages`,
    stargazers_count: stars,
    forks_count: Math.max(1, Math.floor(stars / 8)),
    created_at: '2026-06-14T09:30:00Z',
    updated_at: '2026-09-02T14:10:00Z',
    pushed_at: '2026-09-02T14:10:00Z',
    fork: false,
    archived: false,
    private: false,
  });
  const weeks = Array.from({ length: 26 }, (_, w) => ({
    contributionDays: Array.from({ length: 7 }, (_, d) => ({
      date: `2026-03-${String(((w * 7 + d) % 28) + 1).padStart(2, '0')}`,
      contributionCount: (w * 3 + d) % 6,
    })),
  }));
  return {
    mode: 'connected',
    user: {
      login: 'tanmayjay',
      name: 'Tanmay Kirtania',
      bio: 'Senior Full-Stack Engineer — WordPress, WooCommerce & AI.',
      public_repos: 48,
      followers: 132,
      following: 61,
      html_url: 'https://github.com/tanmayjay',
      avatar_url: 'https://avatars.githubusercontent.com/u/59737258?v=4',
    },
    pinned: [
      {
        name: 'optinmonster-fse',
        fullName: 'tanmayjay/optinmonster-fse',
        htmlUrl: 'https://github.com/tanmayjay/optinmonster-fse',
        description: 'Production full-site-editing theme built from scratch.',
        language: 'PHP',
        languages: [
          { name: 'PHP', size: 8200 },
          { name: 'JavaScript', size: 3100 },
        ],
        stargazersCount: 214,
        forksCount: 31,
        updatedAt: '2026-09-10T11:00:00Z',
        isPrivate: false,
      },
      {
        name: 'dokan-shipping',
        fullName: 'tanmayjay/dokan-shipping',
        htmlUrl: 'https://github.com/tanmayjay/dokan-shipping',
        description: 'Multivendor shipping profiles for Dokan marketplace.',
        language: 'TypeScript',
        languages: [
          { name: 'TypeScript', size: 6400 },
          { name: 'PHP', size: 2900 },
        ],
        stargazersCount: 96,
        forksCount: 12,
        updatedAt: '2026-08-28T16:40:00Z',
        isPrivate: false,
      },
    ],
    recent: [
      repo(101, 'ai-release-notes', 'TypeScript', 41),
      repo(102, 'wp-rolling-releases', 'PHP', 18),
    ],
    top: [
      repo(201, 'woocommerce-tweaks', 'PHP', 187),
      repo(202, 'gutenberg-patterns', 'JavaScript', 73),
    ],
    languages: [
      { language: 'PHP', bytes: 19300, percent: 52, color: '#4F5D95' },
      { language: 'TypeScript', bytes: 9550, percent: 26, color: '#3178c6' },
      { language: 'JavaScript', bytes: 8100, percent: 22, color: '#f1e05a' },
    ],
    events: [
      {
        id: 'evt-1',
        type: 'PushEvent',
        repo: {
          id: 101,
          name: 'tanmayjay/ai-release-notes',
          url: 'https://api.github.com/repos/tanmayjay/ai-release-notes',
        },
        created_at: '2026-09-15T08:20:00Z',
        payload: { commits: [{ message: 'chore: bump' }] },
      },
      {
        id: 'evt-2',
        type: 'WatchEvent',
        repo: {
          id: 303,
          name: 'vercel/next.js',
          url: 'https://api.github.com/repos/vercel/next.js',
        },
        created_at: '2026-09-14T19:02:00Z',
        payload: {},
      },
      {
        id: 'evt-3',
        type: 'PullRequestEvent',
        repo: {
          id: 202,
          name: 'tanmayjay/gutenberg-patterns',
          url: 'https://api.github.com/repos/tanmayjay/gutenberg-patterns',
        },
        created_at: '2026-09-13T12:44:00Z',
        payload: { action: 'opened' },
      },
    ],
    contributions: {
      totalContributions: 1243,
      currentStreak: 9,
      weeks,
      breakdown: { commits: 900, prs: 210, issues: 80, reviews: 53 },
    },
    yearly: [
      { year: 2026, totalContributions: 1243, weeks, breakdown: null },
      { year: 2025, totalContributions: 2310, weeks, breakdown: null },
    ],
    totalStars: 629,
    pullRequests: [
      {
        id: 'pr-1',
        title: 'perf(images): optimize delivery and caching',
        url: 'https://github.com/tanmayjay/portfolio/pull/42',
        number: 42,
        repository: 'tanmayjay/portfolio',
        updatedAt: '2026-09-15T10:15:00Z',
      },
      {
        id: 'pr-2',
        title: 'fix(a11y): disambiguate identical View-all links',
        url: 'https://github.com/tanmayjay/portfolio/pull/41',
        number: 41,
        repository: 'tanmayjay/portfolio',
        updatedAt: '2026-09-14T17:30:00Z',
      },
    ],
  };
}
