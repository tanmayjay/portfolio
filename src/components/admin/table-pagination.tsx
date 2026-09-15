import Link from 'next/link';

import { PER_PAGE_OPTIONS, buildTableHref, totalPages } from '@/lib/admin/table';

interface PaginationProps {
  basePath: string;
  page: number;
  perPage: number;
  total: number;
  current: Record<string, string>;
  prefix?: string;
}

function pageWindow(page: number, pages: number): number[] {
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const out: number[] = [];
  for (let p = Math.max(1, end - 4); p <= end; p++) out.push(p);
  return out;
}

export function TablePagination({
  basePath,
  page,
  perPage,
  total,
  current,
  prefix = '',
}: PaginationProps) {
  const pages = totalPages(total, perPage);
  const safePage = Math.min(page, pages);
  const from = total === 0 ? 0 : (safePage - 1) * perPage + 1;
  const to = Math.min(total, safePage * perPage);

  const linkCls = (active: boolean) =>
    `rounded-md border px-2 py-1 font-mono text-xs transition-colors ${
      active
        ? 'border-green bg-green/[0.12] text-green'
        : 'border-border text-text-faint hover:border-text-faint hover:text-text'
    }`;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
      <p className="font-mono text-xs text-text-faint" aria-live="polite">
        Showing {from}–{to} of {total}
      </p>
      <div className="ml-auto flex flex-wrap items-center gap-1.5">
        <Link
          href={buildTableHref(basePath, current, { page: Math.max(1, safePage - 1) }, prefix)}
          aria-disabled={safePage <= 1}
          className={`${linkCls(false)} ${safePage <= 1 ? 'pointer-events-none opacity-40' : ''}`}
        >
          ← Prev
        </Link>
        {pageWindow(safePage, pages).map((p) => (
          <Link
            key={p}
            href={buildTableHref(basePath, current, { page: p }, prefix)}
            className={linkCls(p === safePage)}
          >
            {p}
          </Link>
        ))}
        <Link
          href={buildTableHref(basePath, current, { page: Math.min(pages, safePage + 1) }, prefix)}
          aria-disabled={safePage >= pages}
          className={`${linkCls(false)} ${safePage >= pages ? 'pointer-events-none opacity-40' : ''}`}
        >
          Next →
        </Link>
        <span className="mx-1 hidden h-4 w-px bg-border sm:inline-block" aria-hidden="true" />
        {PER_PAGE_OPTIONS.map((n) => (
          <Link
            key={n}
            href={buildTableHref(basePath, current, { page: 1, per_page: n }, prefix)}
            className={linkCls(n === perPage)}
            title={`${n} per page`}
          >
            {n}
          </Link>
        ))}
      </div>
    </div>
  );
}
