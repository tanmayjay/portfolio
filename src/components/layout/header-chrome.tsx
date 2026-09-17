'use client';

import { usePathname } from 'next/navigation';

export function HeaderChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  return <header className={isHome ? undefined : 'border-b border-border'}>{children}</header>;
}
