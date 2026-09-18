import { getGitHubConnection } from '@/lib/data/integrations';
import {
  getAggregatedLanguages,
  getGitHubEvents,
  getGitHubUser,
  getLanguagesFromPinned,
  getPinnedAndContributions,
  getRecentPullRequests,
  getRecentlyCreatedRepos,
  getTopRepos,
  getTotalStars,
  getYearlyContributions,
  type ContributionStats,
  type GitHubEvent,
  type GitHubRepo,
  type GitHubUser,
  type LanguageStat,
  type PinnedRepo,
  type RecentPullRequest,
  type YearlyContribution,
} from '@/lib/github';

import { DEFAULT_GITHUB_DISPLAY, type GitHubDisplaySettings } from './github-display';

export type GitHubDashboardData = {
  mode: 'connected' | 'public';
  user: GitHubUser;
  pinned: PinnedRepo[];
  recent: GitHubRepo[];
  top: GitHubRepo[];
  languages: LanguageStat[];
  events: GitHubEvent[];
  contributions: ContributionStats | null;
  yearly: YearlyContribution[];
  totalStars: number;
  pullRequests: RecentPullRequest[];
};

/**
 * Single orchestrator for the homepage GitHub panel.
 * Connected (integration PAT): pinned repos via GraphQL + contributions
 * strip. Public fallback: Recent (2) + Top-starred (2).
 * Never throws — returns null when GitHub is unreachable.
 *
 * `fields` gates both rendering (see GitHubPanel) and fetching: API
 * calls for hidden blocks are skipped. Languages aggregate from the
 * fetched repo lists, so hiding the repo blocks but showing languages
 * still fetches the underlying repos (without their extra calls).
 */
export async function getGitHubDashboardData(
  fields: GitHubDisplaySettings = DEFAULT_GITHUB_DISPLAY,
): Promise<GitHubDashboardData | null> {
  const conn = await getGitHubConnection();

  const user = await getGitHubUser(conn.username, conn.token);
  if (!user) return null;

  // Repo lists back the languages block when their own blocks are hidden.
  const needRecent = fields.show_recent || fields.show_languages;
  const needTop = fields.show_top || fields.show_languages;
  const needLanguages = fields.show_languages;
  const needActivity = fields.show_activity;
  const emptyRepos = Promise.resolve([] as GitHubRepo[]);
  const emptyEvents = Promise.resolve([] as GitHubEvent[]);
  const emptyYearly = Promise.resolve([] as YearlyContribution[]);

  if (conn.connected && conn.token) {
    // Languages prefer pinned data even when the pinned *display* block is
    // hidden — hiding a block must never change another block's numbers.
    const needGraph = fields.show_pinned || fields.show_heatmap || fields.show_languages;
    const [graph, events, recentRaw, yearly, totalStars, pullRequests] = await Promise.all([
      needGraph ? getPinnedAndContributions(conn.username, conn.token) : Promise.resolve(null),
      needActivity ? getGitHubEvents(conn.username, 6, conn.token) : emptyEvents,
      needRecent ? getRecentlyCreatedRepos(conn.username, 4, conn.token) : emptyRepos,
      fields.show_heatmap ? getYearlyContributions(conn.username, conn.token) : emptyYearly,
      getTotalStars(conn.username, conn.token),
      fields.show_pull_requests
        ? getRecentPullRequests(conn.username, conn.token).catch(() => [] as RecentPullRequest[])
        : Promise.resolve([] as RecentPullRequest[]),
    ]);
    const pinned = fields.show_pinned ? (graph?.pinned ?? []).slice(0, 4) : [];
    const recent = recentRaw.slice(0, 2);
    // GraphQL can return empty pinned (none chosen or insufficient scope):
    // fall back to recent + top rather than an empty panel, but keep pinned (0).
    if (fields.show_pinned && pinned.length === 0) {
      const top = needTop
        ? await getTopRepos(
            conn.username,
            2,
            recent.map((r) => r.id),
            conn.token,
          )
        : [];
      return {
        mode: 'public',
        user,
        pinned: [],
        recent: fields.show_recent ? recent : [],
        top,
        languages: needLanguages ? await getAggregatedLanguages([...recent, ...top]) : [],
        events,
        contributions: graph?.contributions ?? null,
        yearly,
        totalStars,
        pullRequests,
      };
    }
    const top = needTop
      ? await getTopRepos(
          conn.username,
          2,
          [...pinned.map((p) => p.fullName), ...recent.map((r) => String(r.id))],
          conn.token,
        )
      : [];
    const pinnedLanguages = fields.show_languages
      ? getLanguagesFromPinned((graph?.pinned ?? []).slice(0, 4))
      : [];
    return {
      mode: 'connected',
      user,
      pinned,
      recent: fields.show_recent ? recent : [],
      top,
      languages: needLanguages
        ? pinnedLanguages.length > 0
          ? pinnedLanguages
          : await getAggregatedLanguages([...recent, ...top])
        : [],
      events,
      contributions: graph?.contributions ?? null,
      yearly,
      totalStars,
      pullRequests,
    };
  }

  const [recent, events, totalStars] = await Promise.all([
    needRecent ? getRecentlyCreatedRepos(conn.username, 2) : emptyRepos,
    needActivity ? getGitHubEvents(conn.username, 6) : emptyEvents,
    getTotalStars(conn.username, conn.token),
  ]);
  const top = needTop
    ? await getTopRepos(
        conn.username,
        2,
        recent.map((r) => r.id),
      )
    : [];
  return {
    mode: 'public',
    user,
    pinned: [],
    recent: fields.show_recent ? recent : [],
    top,
    languages: needLanguages ? await getAggregatedLanguages([...recent, ...top]) : [],
    events,
    contributions: null,
    yearly: [],
    totalStars,
    pullRequests: [],
  };
}
