import Link from 'next/link';

export function AuthBrand({ siteName }: { siteName: string }) {
  return (
    <Link
      href="/"
      className="group flex flex-col items-center gap-2"
      title="Back to homepage"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green/15 font-display text-[19px] text-green">
        {(siteName.trim().charAt(0) || 'T').toUpperCase()}
      </span>
      <span className="font-display text-[19px] text-text transition-colors group-hover:text-green">
        {siteName}
      </span>
      <span className="font-mono text-[11px] tracking-wide text-text-faint transition-colors group-hover:text-text-muted">
        ← Back to website
      </span>
    </Link>
  );
}
