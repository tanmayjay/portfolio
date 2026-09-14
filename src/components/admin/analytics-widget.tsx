import type {
  AnalyticsSummary,
  AnalyticsTimeseriesPoint,
  AnalyticsTopPage,
} from '@/lib/vercel-analytics';

function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

function formatDelta(
  current: number,
  previous: number,
): { text: string; positive: boolean | null } {
  if (previous === 0) {
    if (current === 0) return { text: '—', positive: null };
    return { text: 'new', positive: true };
  }
  const pct = ((current - previous) / previous) * 100;
  const sign = pct > 0 ? '+' : '';
  return {
    text: `${sign}${pct.toFixed(pct % 1 === 0 ? 0 : 1)}%`,
    positive: pct > 0 ? true : pct < 0 ? false : null,
  };
}

function Sparkline({ data }: { data: AnalyticsTimeseriesPoint[] }) {
  if (!data.length) {
    return (
      <div className="py-6 text-center text-[13px] text-text-faint">No traffic in this window.</div>
    );
  }

  const max = Math.max(...data.map((d) => d.pageviews), 1);

  return (
    <div className="flex items-end gap-1.5" role="img" aria-label="Pageviews over last 14 days">
      {data.map((point) => {
        const heightPct = Math.max(6, (point.pageviews / max) * 100);
        const label = point.timestamp
          ? new Date(point.timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })
          : '';
        return (
          <div key={point.timestamp} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className="w-full rounded-sm bg-green/80 transition-colors hover:bg-green"
              style={{ height: `${heightPct}%`, minHeight: '6px', maxHeight: '72px' }}
              title={`${label}: ${formatNumber(point.pageviews)} views · ${formatNumber(point.visitors)} visitors`}
              aria-hidden
            />
            <span className="hidden font-mono text-[9px] leading-none text-text-faint sm:block">
              {label.split(' ')[1] ?? ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function AnalyticsSparklineCard({ timeseries }: { timeseries: AnalyticsTimeseriesPoint[] }) {
  // Fixed-height container so bars can use % heights reliably
  return (
    <div className="h-[96px] px-5 pb-3 pt-4">
      <Sparkline data={timeseries} />
    </div>
  );
}

export function AnalyticsSetupHint() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-bg-card">
      <div className="flex items-center border-b border-border px-5 py-4">
        <h2 className="font-display text-[14.5px] text-text">Analytics</h2>
        <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] tracking-wide text-amber-400">
          not configured
        </span>
      </div>
      <div className="px-5 py-5">
        <p className="text-[13px] leading-relaxed text-text-muted">
          Vercel Web Analytics tracking is active (pageviews are being collected). To show stats
          inside this dashboard, add Vercel API credentials.
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 font-mono text-[12px] leading-relaxed text-text-faint">
          <li>
            Enable Web Analytics in the Vercel project dashboard →{' '}
            <span className="text-text-muted">Analytics</span> → Enable.
          </li>
          <li>
            Create a read-only token at{' '}
            <a
              href="https://vercel.com/account/tokens"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-border underline-offset-2 hover:text-text"
            >
              vercel.com/account/tokens
            </a>{' '}
            (scope: <code className="rounded bg-bg-raised px-1 py-0.5">read:analytics</code>).
          </li>
          <li>
            Set <code className="rounded bg-bg-raised px-1 py-0.5">VERCEL_TOKEN</code> and{' '}
            <code className="rounded bg-bg-raised px-1 py-0.5">VERCEL_PROJECT_ID</code> (and
            optionally <code className="rounded bg-bg-raised px-1 py-0.5">VERCEL_TEAM_ID</code>) in
            your Vercel project Environment Variables and redeploy.
          </li>
        </ol>
        <p className="mt-3 font-mono text-[11px] text-text-faint">
          Find your Project ID in the Vercel dashboard: Project → Settings → General → Project ID (
          <code className="rounded bg-bg-raised px-1 py-0.5">prj_…</code>). Data is production-only
          and cached for 10 minutes.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href="https://vercel.com/docs/analytics/quickstart"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-full border border-border bg-transparent px-3 py-1.5 font-mono text-[11px] text-text-faint transition-colors hover:border-text-faint hover:text-text"
          >
            Vercel Analytics docs ↗
          </a>
          <a
            href="https://vercel.com/docs/rest-api/web-analytics/counts-page-views"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-full border border-border bg-transparent px-3 py-1.5 font-mono text-[11px] text-text-faint transition-colors hover:border-text-faint hover:text-text"
          >
            API reference ↗
          </a>
        </div>
      </div>
    </div>
  );
}

export function AnalyticsErrorCard({ message }: { message: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-bg-card">
      <div className="flex items-center border-b border-border px-5 py-4">
        <h2 className="font-display text-[14.5px] text-text">Analytics</h2>
        <span className="ml-2 rounded-full bg-red-500/15 px-2 py-0.5 font-mono text-[10px] tracking-wide text-red-400">
          error
        </span>
      </div>
      <div className="px-5 py-5">
        <p className="text-[13px] font-medium text-text">Could not load Vercel Analytics.</p>
        <p className="mt-1 max-w-[60ch] text-[12px] leading-relaxed text-text-faint">{message}</p>
        <p className="mt-2 text-[11px] text-text-faint">
          Tracking via <code className="rounded bg-bg-raised px-1 py-0.5">&lt;Analytics /&gt;</code>{' '}
          is still active — this only affects the dashboard widget. Check that{' '}
          <code className="rounded bg-bg-raised px-1 py-0.5">VERCEL_TOKEN</code> and{' '}
          <code className="rounded bg-bg-raised px-1 py-0.5">VERCEL_PROJECT_ID</code> are set
          correctly and the token has{' '}
          <code className="rounded bg-bg-raised px-1 py-0.5">read:analytics</code>.
        </p>
      </div>
    </div>
  );
}

export function AnalyticsWidget({ summary }: { summary: AnalyticsSummary }) {
  const delta = formatDelta(summary.last7Days.pageviews, summary.prev7Days.pageviews);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-bg-card">
      {/* Header */}
      <div className="flex items-center border-b border-border px-5 py-4">
        <h2 className="font-display text-[14.5px] text-text">Analytics</h2>
        <span className="ml-2 hidden font-mono text-[11px] text-text-faint sm:inline">
          · last 14 days · Vercel Web Analytics
        </span>
        <a
          href="https://vercel.com/dashboard"
          target="_blank"
          rel="noreferrer"
          className="ml-auto font-mono text-[11px] text-text-faint transition-colors hover:text-text"
        >
          Vercel dashboard ↗
        </a>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
        <div className="px-5 py-4">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-text-faint">
            7 days
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[22px] leading-none text-text">
              {formatNumber(summary.last7Days.pageviews)}
            </span>
            <span
              className={
                delta.positive === true
                  ? 'font-mono text-[11px] text-green'
                  : delta.positive === false
                    ? 'font-mono text-[11px] text-red-400'
                    : 'font-mono text-[11px] text-text-faint'
              }
            >
              {delta.text}
            </span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-text-faint">
            {formatNumber(summary.last7Days.visitors)} visitors
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-text-faint">vs prev 7 days</div>
        </div>

        <div className="px-5 py-4">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-text-faint">
            30 days
          </div>
          <div className="mt-1 font-display text-[22px] leading-none text-text">
            {formatNumber(summary.last30Days.pageviews)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-text-faint">
            {formatNumber(summary.last30Days.visitors)} visitors
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-text-faint">pageviews</div>
        </div>

        <div className="hidden px-5 py-4 sm:block">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-text-faint">
            Avg / day (30d)
          </div>
          <div className="mt-1 font-display text-[22px] leading-none text-text">
            {formatNumber(Math.round(summary.last30Days.pageviews / 30))}
          </div>
          <div className="mt-1 font-mono text-[11px] text-text-faint">
            {formatNumber(Math.round(summary.last30Days.visitors / 30))} visitors
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-text-faint">daily avg</div>
        </div>

        {/* Mobile fallback for 3rd col */}
        <div className="px-5 py-4 sm:hidden">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-text-faint">
            Visitors (30d)
          </div>
          <div className="mt-1 font-display text-[22px] leading-none text-text">
            {formatNumber(summary.last30Days.visitors)}
          </div>
          <div className="mt-1 font-mono text-[11px] text-text-faint">visitors</div>
        </div>
      </div>

      {/* Sparkline */}
      <AnalyticsSparklineCard timeseries={summary.timeseries} />
      <div className="flex items-center justify-between border-t border-border px-5 py-2">
        <span className="font-mono text-[10.5px] text-text-faint">
          {summary.timeseries[0]?.timestamp
            ? new Date(summary.timeseries[0].timestamp).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })
            : ''}{' '}
          —{' '}
          {summary.timeseries[summary.timeseries.length - 1]?.timestamp
            ? new Date(
                summary.timeseries[summary.timeseries.length - 1].timestamp,
              ).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            : ''}
        </span>
        <span className="font-mono text-[10.5px] text-text-faint">
          {summary.timeseries.reduce((a, b) => a + b.pageviews, 0) > 0
            ? `${formatNumber(summary.timeseries.reduce((a, b) => a + b.pageviews, 0))} views in period`
            : 'no data yet'}
        </span>
      </div>

      {/* Top pages */}
      <div className="border-t border-border">
        <div className="flex items-center px-5 py-3">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-text-faint">
            Top pages (30 days)
          </h3>
        </div>
        {summary.topPages.length ? (
          <ul className="divide-y divide-border">
            {summary.topPages.map((page: AnalyticsTopPage) => (
              <li key={page.requestPath} className="flex items-center gap-3 px-5 py-2.5">
                <span
                  className="min-w-0 flex-1 truncate font-mono text-[12px] text-text-dim"
                  title={page.requestPath}
                >
                  {page.requestPath}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-text-faint">
                  {formatNumber(page.pageviews)} views
                </span>
                <span className="hidden shrink-0 font-mono text-[11px] text-text-faint sm:inline">
                  · {formatNumber(page.visitors)} visitors
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 pb-4 font-mono text-[12px] text-text-faint">
            No page-level data yet — check back after traffic arrives.
          </div>
        )}
      </div>
    </div>
  );
}
