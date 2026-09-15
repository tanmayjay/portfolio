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
 */
export async function getGitHubDashboardData(): Promise<GitHubDashboardData | null> {
  const conn = await getGitHubConnection();

  const user = await getGitHubUser(conn.username, conn.token);
  if (!user) return null;

  if (conn.connected && conn.token) {
    const [graph, events, recentRaw, yearly, totalStars, pullRequests] = await Promise.all([
      getPinnedAndContributions(conn.username, conn.token),
      getGitHubEvents(conn.username, 6, conn.token),
      getRecentlyCreatedRepos(conn.username, 4, conn.token),
      getYearlyContributions(conn.username, conn.token),
      getTotalStars(conn.username, conn.token),
      getRecentPullRequests(conn.username, conn.token).catch(() => [] as RecentPullRequest[]),
    ]);
    const pinned = graph.pinned.slice(0, 4);
    const recent = recentRaw.slice(0, 2);
    // GraphQL can return empty pinned (none chosen or insufficient scope):
    // fall back to recent + top rather than an empty panel, but keep pinned (0).
    if (pinned.length === 0) {
      const top = await getTopRepos(
        conn.username,
        2,
        recent.map((r) => r.id),
        conn.token,
      );
      return {
        mode: 'public',
        user,
        pinned: [],
        recent,
        top,
        languages: await getAggregatedLanguages([...recent, ...top]),
        events,
        contributions: graph.contributions,
        yearly,
        totalStars,
        pullRequests,
      };
    }
    const top = await getTopRepos(
      conn.username,
      2,
      [...pinned.map((p) => p.fullName), ...recent.map((r) => String(r.id))],
      conn.token,
    );
    return {
      mode: 'connected',
      user,
      pinned,
      recent,
      top,
      languages:
        getLanguagesFromPinned(pinned).length > 0
          ? getLanguagesFromPinned(pinned)
          : await getAggregatedLanguages([...recent, ...top]),
      events,
      contributions: graph.contributions,
      yearly,
      totalStars,
      pullRequests,
    };
  }

  const [recent, events, totalStars] = await Promise.all([
    getRecentlyCreatedRepos(conn.username, 2),
    getGitHubEvents(conn.username, 6),
    getTotalStars(conn.username, conn.token),
  ]);
  const top = await getTopRepos(
    conn.username,
    2,
    recent.map((r) => r.id),
  );
  return {
    mode: 'public',
    user,
    pinned: [],
    recent,
    top,
    languages: await getAggregatedLanguages([...recent, ...top]),
    events,
    contributions: null,
    yearly: [],
    totalStars,
    pullRequests: [],
  };
}
