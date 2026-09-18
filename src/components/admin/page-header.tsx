import Link from 'next/link';

import { Button } from '@/components/ui/button';

export function AdminPageHeader({
  title,
  description,
  action,
  secondaryAction,
  actionNode,
}: {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  /** Custom action element (e.g. a modal-opening button) rendered with the actions. */
  actionNode?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
      <div className="min-w-0">
        <h1 className="font-display text-[22px] leading-tight text-text">{title}</h1>
        {description && (
          <p className="mt-1 max-w-[640px] text-[13px] leading-6 text-text-muted">{description}</p>
        )}
      </div>
      {(action || secondaryAction || actionNode) && (
        <div className="flex items-center gap-2">
          {secondaryAction && (
            <Link href={secondaryAction.href}>
              <Button variant="ghost" size="sm">
                {secondaryAction.label}
              </Button>
            </Link>
          )}
          {action && (
            <Link href={action.href}>
              <Button variant="primary" size="sm">
                {action.label}
              </Button>
            </Link>
          )}
          {actionNode}
        </div>
      )}
    </div>
  );
}
