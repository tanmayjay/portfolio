import * as React from 'react';

import { cn } from '@/lib/utils/cn';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-[96px] w-full rounded-md border border-border bg-bg-raised px-3 py-2 text-sm text-text placeholder:text-text-faint focus-visible:outline-none focus-visible:border-green disabled:opacity-50',
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';
