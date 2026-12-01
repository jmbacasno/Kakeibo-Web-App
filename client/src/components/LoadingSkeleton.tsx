import { Skeleton } from './ui/common';

export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="bg-surface border border-line rounded-xl p-6 space-y-4">
      <Skeleton className="h-4 w-1/3 bg-subtle-strong" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-full" />
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 bg-surface border border-line rounded-xl p-5 space-y-3"
          >
            <Skeleton className="h-3 w-24 bg-subtle-strong" />
            <Skeleton className="h-7 w-32 bg-subtle-strong" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-64 rounded-xl bg-surface border border-line" />
        <Skeleton className="h-64 rounded-xl bg-surface border border-line" />
      </div>
    </div>
  );
}
