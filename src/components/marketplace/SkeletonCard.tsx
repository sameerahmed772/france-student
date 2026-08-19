export function SkeletonCard() {
  return (
    <div className="animate-slide-up overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-[16/10] skeleton-shimmer" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 rounded-md skeleton-shimmer" />
        <div className="h-3 w-1/2 rounded-md skeleton-shimmer" />
        <div className="h-3 w-2/3 rounded-md skeleton-shimmer" />
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full skeleton-shimmer" />
          <div className="h-5 w-20 rounded-full skeleton-shimmer" />
          <div className="h-5 w-14 rounded-full skeleton-shimmer" />
        </div>
        <div className="flex gap-2 pt-2">
          <div className="h-9 flex-1 rounded-lg skeleton-shimmer" />
          <div className="h-9 w-20 rounded-lg skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
