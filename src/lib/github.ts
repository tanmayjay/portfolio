export type GitHubUser = {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  avatar_url: string;
};

export type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  languages_url: string;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
};

export type GitHubEvent = {
  id: string;
  type: string;
  repo: { id: number; name: string; url: string };
  created_at: string;
  payload: {
    commits?: { message: string }[];
    action?: string;
    ref?: string;
    ref_type?: string;
    forkee?: { full_name: string };
  };
};

export type LanguageStat = { language: string; bytes: number; percent: number; color: string };

export type PinnedRepo = {
  name: string;
  fullName: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  languages: { name: string; size: number }[];
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  isPrivate: boolean;
};

export type ContributionBreakdown = {
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
};

export type ContributionStats = {
  totalContributions: number;
  currentStreak: number;
  weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
  breakdown: ContributionBreakdown | null;
};

export type YearlyContribution = {
  year: number;
  totalContributions: number;
  weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
  breakdown: ContributionBreakdown | null;
};

export type RecentPullRequest = {
  id: string;
  title: string;
  url: string;
  number: number;
  repository: string;
  updatedAt: string;
};

const LANG_COLORS: Record<string, string> = {
  PHP: '#4F5D95',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Go: '#00ADD8',
  Rust: '#dea584',
  Shell: '#89e051',
  CSS: '#563d7c',
  HTML: '#e34c26',
  Vue: '#41b883',
  Blade: '#f7523f',
  Dart: '#00B4AB',
  Java: '#b07219',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Ruby: '#701516',
  'C++': '#f34b7d',
  C: '#555555',
  Makefile: '#427819',
  Dockerfile: '#384d54',
};

export function languageColor(lang: string): string {
  return LANG_COLORS[lang] ?? '#8b949e';
}

function ghHeaders(token?: string | null): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(token
      ? { Authorization: `Bearer ${token}` }
      : process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {}),
  };
}

async function fetchJson<T>(
  url: string,
  revalidate = 3600,
  token?: string | null,
): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(url, {
      headers: ghHeaders(token),
      next: { revalidate },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchGraphQL<T>(
  token: string,
  query: string,
  variables: Record<string, unknown>,
): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { ...ghHeaders(token), 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T; errors?: unknown };
    if (!json.data || json.errors) return null;
    return json.data;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Server fetch with timeout + graceful fallback — never blocks homepage.
 * Cache 1h (ISR style via fetch revalidate).
 * Pass an integration PAT as `token` for a higher rate limit when connected.
 */
export async function getGitHubUser(
  username: string,
  token?: string | null,
): Promise<GitHubUser | null> {
  if (!username) return null;
  return fetchJson<GitHubUser>(
    `https://api.github.com/users/${encodeURIComponent(username)}`,
    3600,
    token,
  );
}

/** Shared repo pool: one cached request, derived into recent / top slices. */
async function fetchRepoPool(username: string, token?: string | null): Promise<GitHubRepo[]> {
  if (!username) return [];
  // When we have a PAT for the same user, `visibility=all` lets /users/:login/repos
  // return private repos as well — without it only public repos are returned.
  const base = `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`;
  const url = token ? `${base}&visibility=all` : base;
  let data = await fetchJson<GitHubRepo[]>(url, 3600, token);
  // Fine-grained PATs scoped to private repos sometimes need /user/repos; try it as fallback once.
  if ((!data || data.length === 0) && token) {
    const alt = await fetchJson<GitHubRepo[]>(
      `https://api.github.com/user/repos?per_page=100&sort=updated&visibility=all&affiliation=owner`,
      3600,
      token,
    );
    if (alt && alt.length > 0) {
      // /user/repos returns all owned privates for the authed user — keep only the requested login.
      const ownerLogin = username.toLowerCase();
      const ownedByLogin = alt.filter((r) =>
        r.full_name.toLowerCase().startsWith(`${ownerLogin}/`),
      );
      if (ownedByLogin.length > 0) data = ownedByLogin;
    }
  }
  if (!data) return [];
  const owned = data.filter((r) => !r.fork && !r.archived);
  return (owned.length >= 4 ? owned : data.filter((r) => !r.archived)).slice();
}

export async function getRepoPool(username: string, token?: string | null): Promise<GitHubRepo[]> {
  return fetchRepoPool(username, token);
}

export async function getTotalStars(username: string, token?: string | null): Promise<number> {
  const pool = await fetchRepoPool(username, token);
  return pool.reduce((a, r) => a + r.stargazers_count, 0);
}

export async function getGitHubRepos(
  username: string,
  limit = 6,
  token?: string | null,
): Promise<GitHubRepo[]> {
  const pool = await fetchRepoPool(username, token);
  pool.sort((a, b) => (b.pushed_at || b.updated_at).localeCompare(a.pushed_at || a.updated_at));
  return pool.slice(0, limit);
}

/** Most recently pushed repos (excludes forks/archived where possible). */
export async function getRecentRepos(
  username: string,
  limit = 2,
  token?: string | null,
): Promise<GitHubRepo[]> {
  return getGitHubRepos(username, limit, token);
}

/** Most recently created repos (excludes forks/archived where possible). */
export async function getRecentlyCreatedRepos(
  username: string,
  limit = 2,
  token?: string | null,
): Promise<GitHubRepo[]> {
  const pool = await fetchRepoPool(username, token);
  pool.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  return pool.slice(0, limit);
}

/** Highest-starred repos, excluding ids/names already shown (e.g. pinned/recent). */
export async function getTopRepos(
  username: string,
  limit = 2,
  excludeIds: (string | number)[] = [],
  token?: string | null,
): Promise<GitHubRepo[]> {
  const pool = await fetchRepoPool(username, token);
  const excluded = new Set(excludeIds.map((v) => String(v).toLowerCase()));
  return pool
    .filter(
      (r) => !excluded.has(String(r.id).toLowerCase()) && !excluded.has(r.full_name.toLowerCase()),
    )
    .sort((a, b) => b.stargazers_count - a.stargazers_count || b.forks_count - a.forks_count)
    .slice(0, limit);
}

export async function getGitHubEvents(
  username: string,
  limit = 8,
  token?: string | null,
): Promise<GitHubEvent[]> {
  if (!username) return [];
  const data = await fetchJson<GitHubEvent[]>(
    `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=${limit}`,
    600,
    token,
  );
  return data ?? [];
}

export async function getAggregatedLanguages(repos: GitHubRepo[]): Promise<LanguageStat[]> {
  const top = repos.slice(0, 4);
  if (top.length === 0) return [];

  // Try byte-level breakdown via languages_url for accuracy.
  const settled = await Promise.allSettled(
    top.map((r) => fetchJson<Record<string, number>>(r.languages_url, 3600)),
  );
  const totals = new Map<string, number>();
  let hit = false;
  for (const s of settled) {
    if (s.status === 'fulfilled' && s.value) {
      hit = true;
      for (const [lang, bytes] of Object.entries(s.value)) {
        totals.set(lang, (totals.get(lang) ?? 0) + bytes);
      }
    }
  }
  // Fallback: count primary language weighted by stars.
  if (!hit) {
    for (const r of repos) {
      const lang = r.language ?? 'Other';
      totals.set(lang, (totals.get(lang) ?? 0) + Math.max(1, r.stargazers_count + 1));
    }
  }

  const sum = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  const stats = [...totals.entries()]
    .map(([language, bytes]) => ({
      language,
      bytes,
      percent: Math.round((bytes / sum) * 1000) / 10,
      color: languageColor(language),
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 6);
  // Re-normalize percents to 100 for the bar after slicing.
  const sliceBytes = stats.reduce((a, s) => a + s.bytes, 0) || 1;
  return stats.map((s) => ({ ...s, percent: Math.round((s.bytes / sliceBytes) * 1000) / 10 }));
}

type GraphQLPinnedResponse = {
  user: {
    pinnedItems: {
      nodes: {
        name: string;
        nameWithOwner: string;
        description: string | null;
        url: string;
        stargazerCount: number;
        forkCount: number;
        updatedAt: string;
        isPrivate: boolean;
        primaryLanguage: { name: string } | null;
        languages: { edges: { size: number; node: { name: string } }[] };
      }[];
    };
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
      };
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      totalIssueContributions: number;
      totalPullRequestReviewContributions: number;
    };
  } | null;
};

const PINNED_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            nameWithOwner
            description
            url
            stargazerCount
            forkCount
            updatedAt
            isPrivate
            primaryLanguage { name }
            languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
              edges { size node { name } }
            }
          }
        }
      }
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
      }
    }
  }
`;

function computeStreak(
  weeks: { contributionDays: { date: string; contributionCount: number }[] }[],
): number {
  const days = weeks.flatMap((w) => w.contributionDays);
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) streak++;
    else if (i < days.length - 1) break;
    // Trailing today/zero-day: skip a single not-yet-active day at the end.
  }
  return streak;
}

/**
 * Pinned repos + contribution stats in a single GraphQL request.
 * Requires an integration PAT. Returns nulls (not throws) when the token
 * lacks scope or the query fails — callers fall back to REST.
 */
export async function getPinnedAndContributions(
  username: string,
  token: string,
): Promise<{ pinned: PinnedRepo[]; contributions: ContributionStats | null }> {
  const data = await fetchGraphQL<GraphQLPinnedResponse>(token, PINNED_QUERY, {
    login: username,
  });
  const empty = { pinned: [], contributions: null };
  if (!data?.user) return empty;
  const pinned: PinnedRepo[] = (data.user.pinnedItems.nodes ?? []).map((n) => ({
    name: n.name,
    fullName: n.nameWithOwner,
    htmlUrl: n.url,
    description: n.description,
    language: n.primaryLanguage?.name ?? null,
    languages: (n.languages.edges ?? []).map((e) => ({ name: e.node.name, size: e.size })),
    stargazersCount: n.stargazerCount,
    forksCount: n.forkCount,
    updatedAt: n.updatedAt,
    isPrivate: n.isPrivate,
  }));
  const cc = data.user.contributionsCollection;
  const calendar = cc.contributionCalendar;
  const contributions: ContributionStats = {
    totalContributions: calendar.totalContributions,
    currentStreak: computeStreak(calendar.weeks),
    weeks: calendar.weeks,
    breakdown: {
      commits: cc.totalCommitContributions,
      prs: cc.totalPullRequestContributions,
      issues: cc.totalIssueContributions,
      reviews: cc.totalPullRequestReviewContributions,
    },
  };
  return { pinned, contributions };
}

type ContributionYearsResponse = {
  user: { contributionsCollection: { contributionYears: number[] } } | null;
};

type YearCalendarResponse = {
  user: {
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
      };
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      totalIssueContributions: number;
      totalPullRequestReviewContributions: number;
    };
  } | null;
};

const YEARS_QUERY = `query ($login: String!) { user(login: $login) { contributionsCollection { contributionYears } } }`;
const YEAR_CALENDAR_QUERY = `query ($login: String!, $from: DateTime!, $to: DateTime!) { user(login: $login) { contributionsCollection(from: $from, to: $to) { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions } } }`;

/**
 * Full history calendars — one per calendar year — for the heatmap year filter.
 * Sequential on purpose to stay cheap: years → N parallel year queries.
 */
export async function getYearlyContributions(
  username: string,
  token: string,
): Promise<YearlyContribution[]> {
  if (!username || !token) return [];
  const yearsData = await fetchGraphQL<ContributionYearsResponse>(token, YEARS_QUERY, {
    login: username,
  });
  const years = yearsData?.user?.contributionsCollection.contributionYears;
  if (!years || years.length === 0) return [];
  const sorted = [...years].sort((a, b) => b - a);
  const settled = await Promise.allSettled(
    sorted.map(async (year) => {
      const from = `${year}-01-01T00:00:00Z`;
      const to = `${year}-12-31T23:59:59Z`;
      const data = await fetchGraphQL<YearCalendarResponse>(token, YEAR_CALENDAR_QUERY, {
        login: username,
        from,
        to,
      });
      const cc2 = data?.user?.contributionsCollection;
      const cal = cc2?.contributionCalendar;
      if (!cal || !cc2) return null;
      return {
        year,
        totalContributions: cal.totalContributions,
        weeks: cal.weeks,
        breakdown: {
          commits: cc2.totalCommitContributions,
          prs: cc2.totalPullRequestContributions,
          issues: cc2.totalIssueContributions,
          reviews: cc2.totalPullRequestReviewContributions,
        },
      } satisfies YearlyContribution;
    }),
  );
  const out: YearlyContribution[] = [];
  for (const r of settled) {
    if (r.status === 'fulfilled' && r.value) out.push(r.value);
  }
  return out.sort((a, b) => b.year - a.year);
}

type RecentPRsResponse = {
  user: {
    pullRequests: {
      nodes: {
        id: string;
        title: string;
        url: string;
        number: number;
        updatedAt: string;
        repository: { nameWithOwner: string };
      }[];
    };
  } | null;
};

const RECENT_PRS_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      pullRequests(first: 6, orderBy: { field: UPDATED_AT, direction: DESC }) {
        nodes { id title url number updatedAt repository { nameWithOwner } }
      }
    }
  }
`;

export async function getRecentPullRequests(
  username: string,
  token: string,
): Promise<RecentPullRequest[]> {
  const data = await fetchGraphQL<RecentPRsResponse>(token, RECENT_PRS_QUERY, {
    login: username,
  });
  if (!data?.user) return [];
  return data.user.pullRequests.nodes.map((n) => ({
    id: n.id,
    title: n.title,
    url: n.url,
    number: n.number,
    repository: n.repository.nameWithOwner,
    updatedAt: n.updatedAt,
  }));
}

/** Language breakdown from pinned-repo GraphQL language sizes (no extra fetch). */
export function getLanguagesFromPinned(pinned: PinnedRepo[]): LanguageStat[] {
  const totals = new Map<string, number>();
  for (const r of pinned) {
    for (const l of r.languages) {
      totals.set(l.name, (totals.get(l.name) ?? 0) + l.size);
    }
    if (r.languages.length === 0 && r.language) {
      totals.set(r.language, (totals.get(r.language) ?? 0) + 1);
    }
  }
  const sum = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  return [...totals.entries()]
    .map(([language, bytes]) => ({
      language,
      bytes,
      percent: Math.round((bytes / sum) * 1000) / 10,
      color: languageColor(language),
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 6);
}
