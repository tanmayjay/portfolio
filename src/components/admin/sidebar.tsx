'use client';

import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils/cn';

type NavItem = { label: string; href: string; icon: React.ReactNode; badge?: number };
type NavGroup = { label: string; items: NavItem[] };

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[15px] w-[15px] shrink-0"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

// Spinner shown instantly on the nav link being navigated to.
// useLinkStatus tracks the nearest parent <Link> — pending is true from
// click until the new page finishes loading.
function LinkPendingSpinner({ className }: { className?: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      role="status"
      aria-label="Loading page"
      className={cn(
        'h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-text-faint/30 border-t-green',
        className,
      )}
    />
  );
}

const GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        href: '/admin',
        icon: <Icon d="M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10" />,
      },
    ],
  },
  {
    label: 'Portfolio',
    items: [
      {
        label: 'Profile',
        href: '/admin/profile',
        icon: <Icon d="M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />,
      },
      {
        label: 'Experience',
        href: '/admin/experience',
        icon: <Icon d="M4 7h16M4 7v13h16V7M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />,
      },
      {
        label: 'Education',
        href: '/admin/education',
        icon: <Icon d="M22 9L12 4 2 9l10 5 10-5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />,
      },
      {
        label: 'Skills',
        href: '/admin/skills',
        icon: <Icon d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />,
      },
      {
        label: 'Projects',
        href: '/admin/projects',
        icon: (
          <Icon d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
        ),
      },
      {
        label: 'Services',
        href: '/admin/services',
        icon: (
          <Icon d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5L19 19M19 5l-2.5 2.5M7.5 16.5L5 19M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
        ),
      },
      {
        label: 'Products',
        href: '/admin/products',
        icon: <Icon d="M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8" />,
      },
      {
        label: 'Certifications',
        href: '/admin/certifications',
        icon: <Icon d="M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14L7 22l5-3 5 3-1.5-8" />,
      },
    ],
  },
  {
    label: 'Blog',
    items: [
      {
        label: 'Posts',
        href: '/admin/posts',
        icon: <Icon d="M4 4h16v12H8l-4 4V4zM8 8h8M8 12h5" />,
      },
      {
        label: 'Categories & tags',
        href: '/admin/categories',
        icon: <Icon d="M4 4h7l9 9-7 7-9-9V4zM9 9h.01" />,
      },
    ],
  },
  {
    label: 'Site',
    items: [
      {
        label: 'Integrations',
        href: '/admin/integrations',
        icon: <Icon d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0V8zM12 17v5" />,
      },
      {
        label: 'Theme & menu',
        href: '/admin/theme',
        icon: (
          <Icon d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
        ),
      },
      {
        label: 'Media',
        href: '/admin/media',
        icon: (
          <Icon d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM3 17l5-4 4 3 4-4 5 5" />
        ),
      },
      {
        label: 'CV',
        href: '/admin/cv',
        icon: <Icon d="M6 2h9l5 5v15H6V2zM14 2v6h6M9 13h7M9 17h7" />,
      },
      {
        label: 'Messages',
        href: '/admin/messages',
        icon: <Icon d="M4 6h16v10H8l-4 4V6z" />,
      },
      {
        label: 'Email',
        href: '/admin/email',
        icon: <Icon d="M4 6h16v12H4zM4 7l8 6 8-6" />,
      },
      {
        label: 'Settings',
        href: '/admin/settings',
        icon: <Icon d="M4 8h10M18 8h2M4 16h2M10 16h10M14 4v4M6 12v4" />,
      },
    ],
  },
];

export function Sidebar({
  siteName,
  logoUrl,
  nickname,
  unreadMessages = 0,
  collapsed = false,
  onNavigate,
  onToggleCollapse,
}: {
  siteName: string;
  logoUrl?: string | null;
  nickname?: string | null;
  unreadMessages?: number;
  collapsed?: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
}) {
  const pathname = usePathname();
  const groups = GROUPS.map((group) => ({
    ...group,
    items: group.items.map((item) =>
      item.href === '/admin/messages' && unreadMessages > 0
        ? { ...item, badge: unreadMessages }
        : item,
    ),
  }));

  return (
    <aside
      className={cn(
        'flex h-screen h-[100dvh] shrink-0 flex-col overflow-hidden border-r border-border bg-[color-mix(in_srgb,var(--bg)_82%,black)] transition-[width] duration-200',
        collapsed ? 'w-[68px]' : 'w-[248px]',
      )}
    >
      <Link
        href="/"
        className={cn(
          'group flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-5',
          collapsed && 'justify-center px-0',
        )}
        title={collapsed ? `${siteName} — View homepage` : 'View homepage'}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-green/15 font-display text-[15px] text-green">
          {logoUrl?.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl.trim()} alt={siteName} className="h-full w-full object-cover" />
          ) : (
            (siteName.trim().charAt(0) || 'T').toUpperCase()
          )}
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate font-display text-[15px] leading-tight text-text transition-colors group-hover:text-green">
              {siteName}
            </span>
            <span className="mt-0.5 block truncate font-mono text-[10px] tracking-wide text-text-faint transition-colors group-hover:text-text-muted">
              {nickname && nickname.toLowerCase() !== siteName.toLowerCase()
                ? `aka ${nickname} · View site →`
                : 'View site →'}
            </span>
          </span>
        )}
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 py-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {groups.map((group, gi) => (
          <div key={group.label} className={gi > 0 ? 'mt-6' : ''}>
            {collapsed ? (
              <div aria-hidden className="mx-auto mb-2 h-px w-8 bg-border" />
            ) : (
              <div className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-text-faint">
                {group.label}
              </div>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== '/admin' && pathname.startsWith(item.href));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      onClick={onNavigate}
                      className={cn(
                        'group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] transition-all',
                        collapsed && 'justify-center px-0',
                        active
                          ? 'bg-green/[0.10] font-medium text-text'
                          : 'text-text-muted hover:bg-bg-raised hover:text-text',
                      )}
                    >
                      {!collapsed && (
                        <span
                          aria-hidden
                          className={cn(
                            'absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-green transition-opacity',
                            active ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          active ? 'text-green' : 'text-text-faint group-hover:text-text-muted',
                        )}
                      >
                        {item.icon}
                      </span>
                      {!collapsed && item.label}
                      {!collapsed && item.badge !== undefined && item.badge > 0 && (
                        <span
                          aria-label={`${item.badge} unread messages`}
                          className="ml-auto inline-flex min-w-[20px] items-center justify-center rounded-full bg-green px-1.5 py-0.5 font-mono text-[10.5px] font-semibold leading-none !text-[#0d1a12]"
                        >
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}
                      {collapsed && item.badge !== undefined && item.badge > 0 && (
                        <span
                          aria-label={`${item.badge} unread messages`}
                          className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-green"
                        />
                      )}
                      {!collapsed && (
                        <LinkPendingSpinner
                          className={
                            item.badge !== undefined && item.badge > 0 ? 'ml-2' : 'ml-auto'
                          }
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className={cn(
          'flex shrink-0 items-center gap-2 border-t border-border px-5 py-4',
          collapsed && 'flex-col px-0',
        )}
      >
        {!collapsed && (
          <Link
            href="/"
            className="font-mono text-[11px] text-text-faint transition-colors hover:text-text-muted"
          >
            ← Back to website
          </Link>
        )}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border text-text-faint transition-colors hover:border-text-faint hover:text-text"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn('h-[15px] w-[15px] transition-transform', collapsed && 'rotate-180')}
              aria-hidden
            >
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        )}
      </div>
    </aside>
  );
}
