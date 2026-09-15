import Link from 'next/link';

import { buildTableHref } from '@/lib/admin/table';

interface SortThProps {
  label: string;
  column: string;
  basePath: string;
  sort: string;
  dir: 'asc' | 'desc';
  current: Record<string, string>;
  prefix?: string;
  align?: 'left' | 'right';
}

export function SortTh({
  label,
  column,
  basePath,
  sort,
  dir,
  current,
  prefix = '',
  align = 'left',
}: SortThProps) {
  const active = sort === column;
  const nextDir = active && dir === 'asc' ? 'desc' : 'asc';
  const href = buildTableHref(basePath, current, { page: 1, sort: column, dir: nextDir }, prefix);
  return (
    <th
      className={`px-4 py-2 font-mono text-[10.5px] font-normal text-text-faint ${align === 'right' ? 'text-right' : 'text-left'}`}
    >
      <Link
        href={href}
        className={`inline-flex items-center gap-1 transition-colors hover:text-text ${active ? 'text-text' : ''}`}
        title={`Sort by ${label}`}
      >
        {label}
        <span aria-hidden="true" className="text-[9px]">
          {active ? (dir === 'asc' ? '▲' : '▼') : '↕'}
        </span>
      </Link>
    </th>
  );
}
