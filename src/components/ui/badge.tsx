import { cn } from '@/lib/utils/cn';

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-border bg-bg-raised px-2.5 py-1 font-mono text-[11px] leading-none text-text-faint',
        className,
      )}
      {...props}
    />
  );
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const isPublished = status === 'published' || status === 'live';
  const isDraft = status === 'draft' || status === 'beta';
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[10.5px] leading-none',
        isPublished && 'bg-[rgba(62,207,118,.12)] text-green',
        isDraft && 'bg-[rgba(224,164,88,.14)] text-[#e0a458]',
        !isPublished && !isDraft && 'bg-bg-raised border border-border text-text-faint',
        className,
      )}
    >
      {status.toUpperCase()}
    </span>
  );
}
