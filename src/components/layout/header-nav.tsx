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

export function HeaderNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <>
      {items.map((item) => {
        const isCv = item.href === '/cv' || item.label.toLowerCase() === 'cv';
        const isExternal = item.open_in_new_tab || item.item_type === 'external';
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
        const isActive = pathname === '/cv' || pathname.startsWith('/cv/');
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
