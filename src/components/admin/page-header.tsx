import Link from 'next/link';

import { Button } from '@/components/ui/button';

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-[20px] text-text">{title}</h1>
        {description && <p className="mt-1 text-[13.5px] text-text-muted">{description}</p>}
      </div>
      {action && (
        <Link href={action.href}>
          <Button variant="primary" size="sm">
            {action.label}
          </Button>
        </Link>
      )}
    </div>
  );
}
