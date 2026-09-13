import { cn } from '@/lib/utils/cn';

export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mx-auto w-full max-w-[1100px] px-6 sm:px-8 lg:px-10', className)}>
      {children}
    </div>
  );
}
