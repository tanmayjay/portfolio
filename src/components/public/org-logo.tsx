import Image from 'next/image';

import { cn } from '@/lib/utils/cn';

/**
 * Hosts covered by images.remotePatterns in next.config.ts. Anything else
 * (e.g. a legacy external URL) falls back to a plain <img> so a single
 * unconfigured host can't break logo rendering.
 */
function isOptimizable(src: string): boolean {
  return (
    src.startsWith('/') ||
    /\.supabase\.co\//i.test(src) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(src)
  );
}

/**
 * Square logo frame for companies / institutions. Shows the uploaded logo
 * when present, otherwise a generic placeholder (building for companies,
 * graduation cap for educational institutions).
 */
export function OrgLogo({
  src,
  name,
  variant,
  className,
}: {
  src?: string | null;
  name: string;
  variant: 'company' | 'institution';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-border bg-bg-raised',
        className,
      )}
    >
      {src ? (
        isOptimizable(src) ? (
          <Image
            src={src}
            alt={`${name} logo`}
            width={80}
            height={80}
            sizes="40px"
            className="h-full w-full object-contain"
            loading="lazy"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={`${name} logo`}
            className="h-full w-full object-contain"
            loading="lazy"
          />
        )
      ) : variant === 'company' ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-1/2 w-1/2 text-text-faint"
          role="img"
          aria-label={`${name} (no logo)`}
        >
          <rect x="4" y="3" width="16" height="18" rx="1" />
          <path d="M9 21v-4h6v4M8 7h2M8 11h2M14 7h2M14 11h2M8 15h8" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-1/2 w-1/2 text-text-faint"
          role="img"
          aria-label={`${name} (no logo)`}
        >
          <path d="M22 9L12 4 2 9l10 5 10-5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v5" />
        </svg>
      )}
    </span>
  );
}
