'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils/cn';

type NavItem = { label: string; href: string };
type NavGroup = { label: string; items: NavItem[] };

const GROUPS: NavGroup[] = [
  { label: 'Overview', items: [{ label: 'Dashboard', href: '/admin' }] },
  {
    label: 'Portfolio content',
    items: [
      { label: 'Profile', href: '/admin/profile' },
      { label: 'Experience', href: '/admin/experience' },
      { label: 'Education', href: '/admin/education' },
      { label: 'Skills', href: '/admin/skills' },
      { label: 'Projects', href: '/admin/projects' },
      { label: 'Services', href: '/admin/services' },
      { label: 'Products', href: '/admin/products' },
      { label: 'Certifications', href: '/admin/certifications' },
    ],
  },
  {
    label: 'Blog',
    items: [
      { label: 'Posts', href: '/admin/posts' },
      { label: 'Categories & tags', href: '/admin/categories' },
    ],
  },
  {
    label: 'Site',
    items: [
      { label: 'Theme & menu', href: '/admin/theme' },
      { label: 'Media', href: '/admin/media' },
      { label: 'CV', href: '/admin/cv' },
      { label: 'Messages', href: '/admin/messages' },
      { label: 'Settings', href: '/admin/settings' },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[220px] shrink-0 border-r border-border bg-[#0d0d0f] flex flex-col">
      <div className="border-b border-border px-5 py-5 font-display text-[17px] text-text">Admin</div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 pb-2 font-mono text-[10.5px] tracking-wide text-text-faint">{group.label}</div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors',
                      active
                        ? 'bg-[rgba(62,207,118,0.10)] text-green'
                        : 'text-text-muted hover:bg-bg-raised hover:text-text-dim',
                    )}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-green' : 'bg-text-faint')} aria-hidden />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
