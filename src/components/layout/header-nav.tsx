'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type NavItem = {
  id: string;
  label: string;
  href: string;
  item_type: string;
  open_in_new_tab: boolean;
};

function handleHashClick(e: React.MouseEvent<HTMLAnchorElement>, hashHref: string) {
  const hash = hashHref.startsWith('#') ? hashHref : `#${hashHref.split('#').pop()}`;
  const el = document.getElementById(hash.slice(1));
  // Section not on this page (e.g. Blog clicked from /cv or /contact):
  // don't intercept — let the browser navigate to /#id, where the
  // HashScroll component scrolls to the section on arrival.
  if (!el) return;
  e.preventDefault();
  const url = `/${hash}`;
  if (window.location.hash !== hash) window.history.pushState(null, '', url);
  else window.history.replaceState(null, '', url);
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function HeaderNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <>
      {items.map((item) => {
        const isCv = item.href === '/cv' || item.label.toLowerCase() === 'cv';
        const isExternal = item.open_in_new_tab || item.item_type === 'external';
        const isHash = item.href.startsWith('#') || item.href.startsWith('/#');
        const href = item.href.startsWith('#') ? `/${item.href}` : item.href;
        const isActive = isCv ? pathname === '/cv' || pathname.startsWith('/cv/') : false;

        if (isCv) {
          return (
            <Link
              key={item.id}
              href={href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={
                isActive
                  ? 'hidden sm:inline-flex items-center rounded-full border border-green bg-green px-[18px] py-[9px] text-[13.5px] font-semibold leading-none !text-[#0d1a12] transition-colors'
                  : 'hidden sm:inline-flex items-center rounded-full border border-border px-[18px] py-[9px] text-[13.5px] leading-none text-text-dim transition-colors hover:border-green/50 hover:bg-green/10 hover:!text-green'
              }
            >
              {item.label}
            </Link>
          );
        }

        if (isHash && !isExternal) {
          return (
            <a
              key={item.id}
              href={href}
              onClick={(e) => handleHashClick(e, item.href)}
              className="hidden sm:inline-flex items-center text-text-muted transition-colors hover:text-text"
            >
              {item.label}
            </a>
          );
        }

        return (
          <Link
            key={item.id}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="hidden sm:inline-flex items-center text-text-muted transition-colors hover:text-text"
          >
            {item.label}
          </Link>
        );
      })}

      {/* Mobile: show CV only */}
      {(() => {
        const cv = items.find((n) => n.href === '/cv' || n.label.toLowerCase() === 'cv');
        if (!cv) return null;
        const href = cv.href.startsWith('#') ? `/${cv.href}` : cv.href;
        const isExternal = cv.open_in_new_tab || cv.item_type === 'external';
        const isHash = cv.href.startsWith('#') || cv.href.startsWith('/#');
        const isActive = pathname === '/cv' || pathname.startsWith('/cv/');
        if (isHash && !isExternal) {
          return (
            <a
              href={href}
              onClick={(e) => handleHashClick(e, cv.href)}
              aria-current={isActive ? 'page' : undefined}
              className={
                isActive
                  ? 'inline-flex sm:hidden items-center rounded-full border border-green bg-green px-4 py-2 text-[13px] font-semibold leading-none !text-[#0d1a12]'
                  : 'inline-flex sm:hidden items-center rounded-full border border-border px-4 py-2 text-[13px] leading-none text-text-dim transition-colors hover:border-green/50 hover:bg-green/10 hover:!text-green'
              }
            >
              {cv.label}
            </a>
          );
        }
        return (
          <Link
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            aria-current={isActive ? 'page' : undefined}
            className={
              isActive
                ? 'inline-flex sm:hidden items-center rounded-full border border-green bg-green px-4 py-2 text-[13px] font-semibold leading-none !text-[#0d1a12]'
                : 'inline-flex sm:hidden items-center rounded-full border border-border px-4 py-2 text-[13px] leading-none text-text-dim transition-colors hover:border-green/50 hover:bg-green/10 hover:!text-green'
            }
          >
            {cv.label}
          </Link>
        );
      })()}
    </>
  );
}
