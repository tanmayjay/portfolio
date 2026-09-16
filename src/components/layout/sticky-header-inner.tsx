'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const THRESHOLD = 160;

export function StickyHeaderInner({
  siteName,
  showLogo,
  showName,
  logoUrl,
  titleFontClass,
  isScript,
}: {
  siteName: string;
  showLogo: boolean;
  showName: boolean;
  logoUrl: string | null;
  titleFontClass: string;
  isScript: boolean;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setVisible(window.scrollY > THRESHOLD));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0'
      }`}
    >
      <div className="border-b border-border/60 bg-[var(--bg-base, #121214)]/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1100px] items-center gap-4 px-6 py-3 sm:px-8 lg:px-10">
          <Link
            href="/"
            className={`group flex items-center gap-2.5 ${titleFontClass} leading-none tracking-wide transition-opacity hover:opacity-80`}
            aria-label={`${siteName} — home`}
          >
            {showLogo && (
              <Image
                src={logoUrl as string}
                alt=""
                width={64}
                height={64}
                className="h-8 w-8 shrink-0"
                // SVGs bypass the optimizer; keep them unoptimized.
                unoptimized={/\.svg($|[?#])/i.test(logoUrl as string)}
              />
            )}
            {showName && (
              <span
                className={`text-[22px] leading-none text-text ${isScript ? 'translate-y-[0.1em]' : ''}`}
              >
                {siteName}
              </span>
            )}
          </Link>
          <Link
            href="/contact"
            className="ml-auto inline-flex items-center rounded-full bg-green px-[18px] py-[9px] text-[13.5px] font-semibold leading-none !text-[#0d1a12] transition-all hover:shadow-[0_0_24px_rgba(62,207,118,0.45)] motion-safe:hover:scale-[1.03]"
          >
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
