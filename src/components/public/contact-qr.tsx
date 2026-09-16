import { cn } from '@/lib/utils/cn';

// Visiting-card QR uploaded via the admin profile form. Plain <img> like the
// CV profile photo — no Next.js remote-pattern config needed for Storage URLs.
export function ContactQr({
  src,
  size = 'md',
  hideCaption = false,
  className,
}: {
  src: string;
  size?: 'sm' | 'md';
  hideCaption?: boolean;
  className?: string;
}) {
  const dims = size === 'sm' ? 88 : 160;
  return (
    <figure className={cn('flex flex-col items-center gap-2', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="QR code to save contact details"
        width={dims}
        height={dims}
        loading="lazy"
        className="rounded-lg border border-border object-cover"
        style={{ width: dims, height: dims }}
      />
      {!hideCaption && (
        <figcaption className="font-mono text-[11px] text-text-faint">
          Scan to save contact
        </figcaption>
      )}
    </figure>
  );
}
