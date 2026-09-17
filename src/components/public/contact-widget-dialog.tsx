'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils/cn';

import { useFooterOverlap } from './use-footer-overlap';

export type ContactLink = { label: string; href: string };
export type ContactGroup = { prompt: string; links: ContactLink[] };

// Brand icons live in public/social/<slug>.png. Missing files hide
// gracefully via onError so the button still renders.
const ICON_SLUG: Record<string, string> = {
  CV: 'cv',
  Email: 'email',
  GitHub: 'github',
  'X / Twitter': 'x',
  Facebook: 'facebook',
  Instagram: 'instagram',
  YouTube: 'youtube',
  WordPress: 'wordpress',
  LinkedIn: 'linkedin',
  Medium: 'medium',
  'Dev.to': 'devto',
  'Stack Overflow': 'stackoverflow',
  Dribbble: 'dribbble',
  Upwork: 'upwork',
  Freelancer: 'freelancer',
  Fiverr: 'fiverr',
  Website: 'website',
  Taplink: 'taplink',
  'Buy Me a Coffee': 'buy-me-a-coffee',
  Patreon: 'patreon',
  'GitHub Sponsors': 'github-sponsors',
};

function BrandIcon({ label }: { label: string }) {
  const slug = ICON_SLUG[label] ?? 'website';
  // Icons are full-bleed tiles — seat each in a white rounded tile so it
  // reads on any button color (e.g. LinkedIn blue on the LinkedIn button).
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-white p-[3px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/social/${slug}.png`}
        alt=""
        width={22}
        height={22}
        loading="lazy"
        className="h-full w-full object-contain"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </span>
  );
}

// Per-brand button colors, following the classic link-in-bio pattern.
// Translucent so the shared backdrop-blur + inset sheen read as glass.
const BRAND_CLASS: Record<string, string> = {
  CV: 'bg-[#009dc4]/50 text-white',
  Email: 'bg-[#c41e3a]/50 text-white',
  GitHub: 'border border-white/10 bg-[#2d2d30]/40 text-white',
  LinkedIn: 'bg-[#0077b5]/50 text-white',
  'X / Twitter': 'border border-white/15 bg-[#0a0a0a]/40 text-white',
  Facebook: 'bg-[#1877f2]/50 text-white',
  Instagram: 'bg-[#e1306c]/50 text-white',
  YouTube: 'bg-[#ff0000]/50 text-white',
  WordPress: 'bg-[#21759b]/50 text-white',
  Medium: 'border border-white/15 bg-[#0d0d0d]/40 text-white',
  'Dev.to': 'border border-white/15 bg-[#141414]/40 text-white',
  'Stack Overflow': 'bg-[#f48024]/55 text-white',
  Dribbble: 'bg-[#ea4c89]/50 text-white',
  Upwork: 'bg-[#14A800]/50 text-white',
  Freelancer: 'bg-[#00b7fc]/50 text-white',
  Fiverr: 'bg-[#1dbf73]/50 text-white',
  Website: 'bg-[#1e3a8a]/50 text-white',
  Taplink: 'bg-green/55 text-white',
  'Buy Me a Coffee': 'bg-[#ffdd00]/55 text-white',
  Patreon: 'bg-[#ff424d]/50 text-white',
  'GitHub Sponsors': 'bg-[#ea4aaa]/50 text-white',
};

function ActionButton({
  href,
  internal = false,
  download = false,
  label,
  subtitle,
  icon,
  brandClass,
}: {
  href: string;
  internal?: boolean;
  download?: boolean;
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  brandClass: string;
}) {
  const cls = cn(
    'relative flex items-center rounded-xl bg-gradient-to-b from-white/[0.12] to-transparent px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green',
    brandClass,
  );
  const body = (
    <>
      <span className="absolute left-4 flex h-7 w-7 items-center justify-center">{icon}</span>
      <span className="min-w-0 flex-1 text-center">
        <span className="block text-[15px] font-bold tracking-wide">{label}</span>
        {subtitle && (
          <span className="mt-0.5 block truncate text-[11.5px] opacity-80">{subtitle}</span>
        )}
      </span>
    </>
  );
  if (internal) {
    return (
      <Link href={href} className={cls}>
        {body}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download={download || undefined}
      className={cls}
    >
      {body}
    </a>
  );
}

// Floating contact-links button + non-modal popover. Renders our own
// visiting card from profile data already in the DB — avatar (site favicon
// fallback), name, email and brand-styled social buttons. No third-party
// scripts, no iframes. The popover has no backdrop and never locks scroll.
export function ContactWidgetDialog({
  name,
  headline,
  avatarUrl,
  fallbackIconUrl,
  email,
  groups,
  cvHref,
}: {
  name: string;
  headline?: string | null;
  avatarUrl?: string | null;
  fallbackIconUrl: string;
  email?: string | null;
  groups: ContactGroup[];
  cvHref?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const overlap = useFooterOverlap();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  function handleToggle() {
    setOpen((prev) => !prev);
  }

  // Escape closes; focus moves into the popover on open and back to the
  // trigger on close. No scroll lock, no backdrop — non-modal by design.
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    popoverRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      trigger?.focus({ preventScroll: true });
    };
  }, [open, close]);

  const iconUrl = avatarUrl?.trim() || fallbackIconUrl;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-label={open ? 'Close contact links' : 'Open contact links'}
        aria-expanded={open}
        title={open ? 'Close links' : 'Links'}
        className="fixed bottom-[88px] right-6 z-50 inline-flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#0e0e11] shadow-lg transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
        style={{ marginBottom: overlap }}
      >
        {open ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="h-6 w-6 text-green"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/logo-links.svg"
            alt=""
            width={56}
            height={56}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
      </button>

      {open && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label="Contact links"
          tabIndex={-1}
          style={{ marginBottom: overlap }}
          className="fixed bottom-[160px] right-6 z-50 flex max-h-[70dvh] w-[min(375px,calc(100vw-3rem))] flex-col overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--green)_22%,var(--border))] bg-[var(--bg-card)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_48px_-12px_rgba(0,0,0,0.65)] transition-all focus:outline-none supports-[backdrop-filter]:bg-[color-mix(in_srgb,var(--green)_6%,var(--bg-card))] supports-[backdrop-filter]:backdrop-blur-sm"
        >
          <div className="relative shrink-0 px-6 pb-5 pt-6 text-center">
            <button
              type="button"
              onClick={close}
              aria-label="Close contact links"
              className="absolute right-3 top-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-text-muted transition-colors hover:border-text-faint hover:text-text"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                className="h-4 w-4"
                aria-hidden
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={iconUrl}
              alt=""
              width={80}
              height={80}
              loading="lazy"
              className="mx-auto h-20 w-20 rounded-full border-2 border-white/10 object-cover"
            />
            <div className="mt-3 font-display text-[20px] leading-tight text-white">{name}</div>
            {headline?.trim() && (
              <div className="mx-auto mt-1 max-w-[280px] text-[12.5px] leading-5 text-white/60">
                {headline}
              </div>
            )}
          </div>
          <div className="mx-4 mb-4 mt-3 min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <ul className="space-y-2 px-3 py-1">
              <li>
                {cvHref?.trim() ? (
                  <ActionButton
                    href={cvHref.trim()}
                    download
                    label="Resume"
                    icon={<BrandIcon label="CV" />}
                    brandClass={BRAND_CLASS.CV}
                  />
                ) : (
                  <ActionButton
                    href="/cv"
                    internal
                    label="Resume"
                    icon={<BrandIcon label="CV" />}
                    brandClass={BRAND_CLASS.CV}
                  />
                )}
              </li>
              {email?.trim() && (
                <li>
                  <ActionButton
                    href={`mailto:${email.trim()}`}
                    label="Email"
                    icon={<BrandIcon label="Email" />}
                    brandClass={BRAND_CLASS.Email}
                  />
                </li>
              )}
              {groups.map((g) => (
                <li key={g.prompt} className="pt-1">
                  <div aria-hidden className="flex items-center gap-3 px-1 pb-2 pt-1">
                    <span className="h-px flex-1 bg-white/10" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-faint">
                      {g.prompt}
                    </span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>
                  <ul className="space-y-2">
                    {g.links.map((s) => (
                      <li key={s.label}>
                        <ActionButton
                          href={s.href}
                          label={s.label}
                          icon={<BrandIcon label={s.label} />}
                          brandClass={BRAND_CLASS[s.label] ?? 'bg-bg-raised text-text'}
                        />
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
