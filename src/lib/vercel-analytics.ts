/**
 * Vercel Web Analytics — server-side helper that queries the Vercel REST API.
 *
 * Data is only available when the app is deployed to Vercel **and** Web
 * Analytics is enabled for the project. All queries are `production` scoped
 * (Vercel's default for this dataset) and fail gracefully when credentials
 * are missing or the API returns an error.
 *
 * Required env vars (server-only, never prefix with NEXT_PUBLIC_):
 *   VERCEL_TOKEN  (or VERCEL_ACCESS_TOKEN / VERCEL_API_TOKEN)
 *   VERCEL_PROJECT_ID  (or VERCEL_ANALYTICS_PROJECT_ID) — e.g. prj_xxx
 * Optional:
 *   VERCEL_TEAM_ID     (or VERCEL_ANALYTICS_TEAM_ID) — e.g. team_xxx
 *
 * Token scopes: `read:analytics` or broader. Create at
 * https://vercel.com/account/tokens
 *
 * Docs:
 *  https://vercel.com/docs/analytics/web-analytics-api
 *  https://vercel.com/docs/rest-api/web-analytics/counts-page-views
 *  https://vercel.com/docs/rest-api/web-analytics/aggregates-page-views
 */

export type AnalyticsCounts = {
  pageviews: number;
  visitors: number;
};

export type AnalyticsTimeseriesPoint = {
  timestamp: string;
  pageviews: number;
  visitors: number;
};

export type AnalyticsTopPage = {
  requestPath: string;
  pageviews: number;
  visitors: number;
};

export type AnalyticsSummary = {
  last7Days: AnalyticsCounts;
  last30Days: AnalyticsCounts;
  prev7Days: AnalyticsCounts;
  timeseries: AnalyticsTimeseriesPoint[];
  topPages: AnalyticsTopPage[];
};

type VercelAnalyticsConfig = {
  token: string;
  projectId: string;
  teamId: string | null;
};

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

function getConfig(): VercelAnalyticsConfig | null {
  const token =
    process.env.VERCEL_TOKEN ??
    process.env.VERCEL_ACCESS_TOKEN ??
    process.env.VERCEL_API_TOKEN ??
    process.env.VERCEL_ANALYTICS_TOKEN ??
    null;

  const projectId =
    process.env.VERCEL_PROJECT_ID ??
    process.env.VERCEL_ANALYTICS_PROJECT_ID ??
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_ID ??
    null;

  const teamId =
    process.env.VERCEL_TEAM_ID ??
    process.env.VERCEL_ANALYTICS_TEAM_ID ??
    process.env.VERCEL_TEAM_SLUG ??
    null;

  if (!token || !projectId) return null;
  return { token, projectId, teamId };
}

export function isVercelAnalyticsConfigured(): boolean {
  return getConfig() !== null;
}

export function getVercelAnalyticsConfigStatus(): {
  configured: boolean;
  hasToken: boolean;
  hasProjectId: boolean;
  hasTeamId: boolean;
} {
  const token = !!(
    process.env.VERCEL_TOKEN ??
    process.env.VERCEL_ACCESS_TOKEN ??
    process.env.VERCEL_API_TOKEN ??
    process.env.VERCEL_ANALYTICS_TOKEN
  );
  const projectId = !!(
    process.env.VERCEL_PROJECT_ID ??
    process.env.VERCEL_ANALYTICS_PROJECT_ID ??
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_ID
  );
  const teamId = !!(
    process.env.VERCEL_TEAM_ID ??
    process.env.VERCEL_ANALYTICS_TEAM_ID ??
    process.env.VERCEL_TEAM_SLUG
  );
  return {
    configured: token && projectId,
    hasToken: token,
    hasProjectId: projectId,
    hasTeamId: teamId,
  };
}

// ---------------------------------------------------------------------------
// Low-level fetch helpers
// ---------------------------------------------------------------------------

const BASE = 'https://api.vercel.com/v1/query/web-analytics';

const REVALIDATE_SECONDS = 600; // 10 min — dashboard keeps fresh without hammering API

function buildUrl(
  path: string,
  config: VercelAnalyticsConfig,
  params: Record<string, string | string[] | undefined>,
): string {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set('projectId', config.projectId);
  if (config.teamId) url.searchParams.set('teamId', config.teamId);

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) url.searchParams.append(key, v);
    } else {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

async function vercelFetch<T>(url: string, token: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    // ISR-style cache — avoids hammering Vercel API on every dashboard load.
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const hint =
      res.status === 401
        ? 'Invalid Vercel token — check VERCEL_TOKEN.'
        : res.status === 402
          ? 'Analytics requires a paid plan or enabling Web Analytics in the Vercel dashboard.'
          : res.status === 404
            ? 'Project not found — check VERCEL_PROJECT_ID.'
            : body.slice(0, 400);
    throw new Error(`Vercel Analytics API ${res.status}: ${hint}`);
  }

  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// API response shapes (defensively typed — Vercel may add fields)
// ---------------------------------------------------------------------------

type CountResponse = {
  data: { pageviews: number; visitors: number };
  // alternate shape seen in docs: { pageviews, visitors } at top level
  pageviews?: number;
  visitors?: number;
};

type AggregateResponse = {
  data: Array<{
    timestamp?: string;
    pageviews: number;
    visitors: number;
    // when `by=requestPath`, Vercel returns the breakdown key
    requestPath?: string;
    // generic dimension bucket
    [key: string]: unknown;
  }>;
};

function parseCounts(raw: CountResponse): AnalyticsCounts {
  if (raw.data && typeof raw.data.pageviews === 'number') {
    return { pageviews: raw.data.pageviews, visitors: raw.data.visitors };
  }
  // Fallback: top-level shape
  if (typeof raw.pageviews === 'number') {
    return {
      pageviews: raw.pageviews,
      visitors: raw.visitors ?? 0,
    };
  }
  return { pageviews: 0, visitors: 0 };
}

// ---------------------------------------------------------------------------
// Public query functions
// ---------------------------------------------------------------------------

function toIso(d: Date): string {
  return d.toISOString();
}

function daysAgo(days: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d;
}

export async function fetchAnalyticsCounts(opts: {
  since: string;
  until: string;
  filter?: string;
}): Promise<AnalyticsCounts> {
  const config = getConfig();
  if (!config) throw new Error('Vercel Analytics is not configured.');

  const url = buildUrl('/visits/count', config, {
    since: opts.since,
    until: opts.until,
    ...(opts.filter ? { filter: opts.filter } : {}),
  });

  const raw = await vercelFetch<CountResponse>(url, config.token);
  return parseCounts(raw);
}

export async function fetchAnalyticsTimeseries(opts: {
  since: string;
  until: string;
  granularity?: 'day' | 'week';
}): Promise<AnalyticsTimeseriesPoint[]> {
  const config = getConfig();
  if (!config) throw new Error('Vercel Analytics is not configured.');

  const by = opts.granularity ?? 'day';
  const url = buildUrl('/visits/aggregate', config, {
    since: opts.since,
    until: opts.until,
    by: [by],
  });

  const raw = await vercelFetch<AggregateResponse>(url, config.token);
  return (raw.data ?? []).map((d) => ({
    timestamp: (d.timestamp as string) ?? '',
    pageviews: d.pageviews ?? 0,
    visitors: d.visitors ?? 0,
  }));
}

export async function fetchAnalyticsTopPages(opts: {
  since: string;
  until: string;
  limit?: number;
}): Promise<AnalyticsTopPage[]> {
  const config = getConfig();
  if (!config) throw new Error('Vercel Analytics is not configured.');

  const url = buildUrl('/visits/aggregate', config, {
    since: opts.since,
    until: opts.until,
    by: ['requestPath'],
    limit: String(opts.limit ?? 5),
  });

  const raw = await vercelFetch<AggregateResponse>(url, config.token);
  return (raw.data ?? [])
    .filter((d) => typeof d.requestPath === 'string')
    .map((d) => ({
      requestPath: d.requestPath as string,
      pageviews: d.pageviews ?? 0,
      visitors: d.visitors ?? 0,
    }));
}

/**
 * Convenience: fetch the full dashboard payload in parallel.
 * Returns null when not configured (caller should show setup hint).
 * Throws with a descriptive message when the API itself fails.
 */
export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary | null> {
  const config = getConfig();
  if (!config) return null;

  const now = new Date();
  const since7 = toIso(daysAgo(7));
  const since30 = toIso(daysAgo(30));
  const since14 = toIso(daysAgo(14));
  const prev7Since = toIso(daysAgo(14));
  const prev7Until = toIso(daysAgo(7));
  const until = toIso(now);

  const [last7Days, last30Days, prev7Days, timeseries, topPages] = await Promise.all([
    fetchAnalyticsCounts({ since: since7, until }),
    fetchAnalyticsCounts({ since: since30, until }),
    fetchAnalyticsCounts({ since: prev7Since, until: prev7Until }),
    // 14-day day-granularity series for the sparkline
    fetchAnalyticsTimeseries({ since: since14, until, granularity: 'day' }),
    fetchAnalyticsTopPages({ since: since30, until, limit: 5 }),
  ]);

  return { last7Days, last30Days, prev7Days, timeseries, topPages };
}
