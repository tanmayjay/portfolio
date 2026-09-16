import Link from 'next/link';

import { CardArt } from '@/components/public/card-art';

type EditorCardProps = {
  filename: string;
  title: string;
  href: string;
  description?: string | null;
  descriptionLines?: 2 | 3;
  imageUrl?: string | null;
  imageAlt?: string;
  showImage?: boolean;
  artSeed: string;
  accentVar: string;
  chips?: string[];
  meta?: React.ReactNode;
  footerExtra?: React.ReactNode;
  detailsLabel?: string;
};

function Filename({ filename }: { filename: string }) {
  const dot = filename.lastIndexOf('.');
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  const ext = dot > 0 ? filename.slice(dot) : '';
  return (
    <span className="truncate font-mono text-[12.5px]">
      <span className="font-semibold text-text">{base}</span>
      {ext && <span className="text-text-faint">{ext}</span>}
    </span>
  );
}

function Dots() {
  return (
    <span className="flex shrink-0 items-center gap-1.5" aria-hidden>
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
    </span>
  );
}

/**
 * Editor-window card: traffic-lights + filename bar, generative line-art
 * (or cover image when set), title, description, skill chips and a
 * View-details footer — shared by home sections and list pages.
 */
export function EditorCard({
  filename,
  title,
  href,
  description,
  descriptionLines = 3,
  imageUrl,
  imageAlt,
  showImage = true,
  artSeed,
  accentVar,
  chips = [],
  meta,
  footerExtra,
  detailsLabel = 'View details',
}: EditorCardProps) {
  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-[12px] border border-border bg-bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors"
      style={{ ['--card-accent' as string]: accentVar }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(520px circle at 0% 0%, color-mix(in srgb, var(--card-accent) 7%, transparent), transparent 55%)',
        }}
      />
      <div className="relative flex items-center gap-3 border-b border-border bg-bg-raised/50 px-4 py-2.5">
        <Dots />
        <Filename filename={filename} />
      </div>
      <Link href={href} className="relative block" aria-label={`${title} — view details`}>
        {imageUrl?.trim() && showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={imageAlt ?? `${title} cover`}
            loading="lazy"
            decoding="async"
            className="h-[190px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <CardArt seed={artSeed} />
        )}
      </Link>
      <div className="relative flex flex-1 flex-col p-5">
        <Link href={href} className="block">
          <h3 className="font-display text-[17px] leading-snug text-text">{title}</h3>
        </Link>
        {meta}
        {description && (
          <p
            className={
              descriptionLines === 2
                ? 'mt-2 line-clamp-2 whitespace-pre-wrap text-[13.5px] leading-6 text-text-muted'
                : 'mt-2 line-clamp-3 whitespace-pre-wrap text-[13.5px] leading-6 text-text-muted'
            }
          >
            {description}
          </p>
        )}
        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <span
                key={chip}
                className="rounded-[6px] border border-border bg-bg-raised px-2 py-0.5 font-mono text-[11px] text-text-muted"
              >
                {chip}
              </span>
            ))}
          </div>
        )}
        <div className="min-h-4 flex-1" aria-hidden />
        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--card-accent)] transition-colors hover:underline"
          >
            {detailsLabel}
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              ›
            </span>
          </Link>
          {footerExtra}
        </div>
      </div>
    </article>
  );
}
