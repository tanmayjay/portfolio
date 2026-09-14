import { Skeleton } from '@/components/ui/skeleton';

// Shown automatically while navigating between admin pages —
// mirrors the AdminPageHeader + table-card layout so the content
// area never looks dead between click and render.
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading admin page">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="mt-2 h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-8 w-32" />
      </div>

      <div className="mt-6 overflow-hidden rounded-[10px] border border-border bg-bg-card">
        <div className="divide-y divide-border">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3.5">
              <Skeleton className="h-4 max-w-[220px] flex-1" />
              <Skeleton className="hidden h-4 w-40 sm:block" />
              <Skeleton className="ml-auto h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
