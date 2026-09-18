'use client';

import { useMemo, useState } from 'react';

import type { YearlyContribution } from '@/lib/github';

function level(count: number): string {
  if (count === 0) return 'bg-border/50';
  if (count <= 3) return 'bg-green/30';
  if (count <= 6) return 'bg-green/60';
  if (count <= 9) return 'bg-green/80';
  return 'bg-green';
}

export function ContributionHeatmap({
  yearly,
  fallbackTotal,
  fallbackWeeks,
}: {
  yearly: YearlyContribution[];
  fallbackTotal: number;
  fallbackWeeks: { contributionDays: { date: string; contributionCount: number }[] }[];
}) {
  const normalized: YearlyContribution[] = useMemo(() => {
    if (yearly.length > 0) return yearly;
    if (fallbackWeeks.length === 0) return [];
    const lastYear = new Date().getFullYear();
    return [
      {
        year: lastYear,
        totalContributions: fallbackTotal,
        weeks: fallbackWeeks,
        breakdown: null,
      },
    ];
  }, [yearly, fallbackTotal, fallbackWeeks]);

  const [selected, setSelected] = useState<number>(() => normalized[0]?.year ?? 0);
  const active = normalized.find((y) => y.year === selected) ?? normalized[0] ?? null;

  if (!active) return null;

  const monthLabels = (() => {
    const out: string[] = Array(active.weeks.length).fill('');
    let last = '';
    active.weeks.forEach((w, ci) => {
      const first = w.contributionDays[0];
      if (!first) return;
      const d = new Date(first.date);
      if (Number.isNaN(d.getTime())) return;
      const m = d.toLocaleDateString('en-US', { month: 'short' });
      if (m !== last) {
        out[ci] = m;
        last = m;
      }
    });
    return out;
  })();

  return (
    <div className="relative rounded-[12px] border border-border bg-bg-raised p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wide text-text-faint">
            {active.totalContributions.toLocaleString()} contributions in {active.year}
          </div>
          {active.breakdown && (
            <div className="mt-1 font-mono text-[11px] text-text-faint">
              {active.breakdown.commits} commits · {active.breakdown.prs} PRs ·{' '}
              {active.breakdown.issues} issues · {active.breakdown.reviews} reviews
            </div>
          )}
          <div className="mt-1 hidden font-mono text-[11px] text-text-faint sm:flex sm:items-center sm:gap-1.5">
            Less
            <span className="inline-flex gap-1 align-middle">
              <span className="h-2.5 w-2.5 rounded-[2px] bg-border/50" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-green/30" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-green/60" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-[2px] bg-green" aria-hidden />
            </span>
            More
          </div>
        </div>
        {normalized.length > 1 && (
          <div role="tablist" aria-label="Contribution year" className="flex flex-wrap gap-1.5">
            {normalized.map((y) => (
              <button
                key={y.year}
                type="button"
                role="tab"
                aria-selected={y.year === selected}
                onClick={() => setSelected(y.year)}
                className={
                  y.year === selected
                    ? 'cursor-pointer rounded-[2px] bg-green px-2 py-0.5 font-mono text-[10px] on-green'
                    : 'cursor-pointer rounded-[2px] border border-border bg-bg-card px-2 py-0.5 font-mono text-[10px] text-text-muted hover:border-green/30 hover:text-text'
                }
              >
                {y.year}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 overflow-x-auto pb-1 [scrollbar-width:thin]">
        <div
          className="grid gap-[3px] font-mono text-[10px] text-text-faint"
          style={{ gridTemplateColumns: `repeat(${active.weeks.length}, minmax(12px, 1fr))` }}
        >
          {monthLabels.map((m, i) => (
            <span key={i} className="overflow-visible whitespace-nowrap">
              {m}
            </span>
          ))}
        </div>
        <div
          className="mt-1.5 grid gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${active.weeks.length}, minmax(12px, 1fr))` }}
        >
          {active.weeks.map((w, wi) => (
            <div key={wi} className="grid grid-rows-7 gap-[3px]">
              {w.contributionDays.map((d) => (
                <span
                  key={d.date}
                  title={`${d.date}: ${d.contributionCount} contribution${d.contributionCount === 1 ? '' : 's'}`}
                  className={`aspect-square w-full rounded-[2px] ${level(d.contributionCount)}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
