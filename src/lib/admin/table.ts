export type SortDir = 'asc' | 'desc';

export interface TableParams {
  page: number;
  perPage: number;
  sort: string;
  dir: SortDir;
}

interface ParseOptions {
  defaultSort: string;
  defaultDir?: SortDir;
  allowedSorts: readonly string[];
  defaultPerPage?: number;
}

export const PER_PAGE_OPTIONS = [10, 20, 50, 100] as const;
export const DEFAULT_PER_PAGE = 20;
export const MAX_BULK_IDS = 100;

function first(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

export function parseTableParams(
  searchParams: Record<string, string | string[] | undefined>,
  opts: ParseOptions,
  prefix = '',
): TableParams {
  const pageRaw = Number(first(searchParams[`${prefix}page`]));
  const perPageRaw = Number(first(searchParams[`${prefix}per_page`]));
  const sortRaw = first(searchParams[`${prefix}sort`]);
  const dirRaw = first(searchParams[`${prefix}dir`]);

  const perPage = PER_PAGE_OPTIONS.includes(perPageRaw as (typeof PER_PAGE_OPTIONS)[number])
    ? perPageRaw
    : (opts.defaultPerPage ?? DEFAULT_PER_PAGE);

  return {
    page: Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1,
    perPage,
    sort:
      sortRaw && (opts.allowedSorts as readonly string[]).includes(sortRaw)
        ? sortRaw
        : opts.defaultSort,
    dir: dirRaw === 'asc' || dirRaw === 'desc' ? dirRaw : (opts.defaultDir ?? 'desc'),
  };
}

export function tableRange(page: number, perPage: number): { from: number; to: number } {
  const from = (page - 1) * perPage;
  return { from, to: from + perPage - 1 };
}

export function totalPages(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage));
}

/**
 * Build an href preserving existing table params + extra query (e.g. status
 * filter), applying overrides. Resets nothing implicitly — callers pass
 * `page: 1` when sort/per-page changes.
 */
export function buildTableHref(
  basePath: string,
  current: Record<string, string>,
  overrides: Record<string, string | number>,
  prefix = '',
): string {
  const params = new URLSearchParams(current);
  for (const [k, v] of Object.entries(overrides)) {
    params.set(`${prefix}${k}`, String(v));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Flatten Next.js searchParams (possibly arrays) to a plain string map. */
export function flatParams(
  searchParams: Record<string, string | string[] | undefined>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(searchParams)) {
    const f = first(v);
    if (f !== undefined) out[k] = f;
  }
  return out;
}

export function parseBulkIds(formData: FormData): string[] {
  const raw = formData.get('ids');
  if (!raw) return [];
  try {
    const arr = JSON.parse(String(raw));
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((v): v is string => typeof v === 'string' && v.length > 0)
      .slice(0, MAX_BULK_IDS);
  } catch {
    return [];
  }
}
