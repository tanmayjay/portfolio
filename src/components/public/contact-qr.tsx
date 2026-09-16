import { cn } from '@/lib/utils/cn';

// Visiting-card QR uploaded via the admin profile form. Plain <img> like the
// CV profile photo — no Next.js remote-pattern config needed for Storage URLs.
export function ContactQr({
  src,
  size = 'md',
  className,
}: {
  src: string;
  size?: 'sm' | 'md';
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
        className="rounded-lg border border-border bg-white object-cover"
        style={{ width: dims, height: dims }}
      />
      <figcaption className="font-mono text-[11px] text-text-faint">
        Scan to save contact
      </figcaption>
    </figure>
  );
}
