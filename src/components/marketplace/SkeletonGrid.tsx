export function SkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div 
          key={i} 
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-card animate-pulse"
        >
          <div className="aspect-[16/10] bg-muted relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-shimmer" />
          </div>
          <div className="p-4 space-y-3">
            <div className="flex justify-between">
              <div className="h-5 w-2/3 bg-muted rounded" />
              <div className="h-5 w-1/4 bg-muted rounded" />
            </div>
            <div className="h-4 w-1/2 bg-muted rounded" />
            <div className="space-y-2">
              <div className="h-3 w-full bg-muted rounded" />
              <div className="h-3 w-4/5 bg-muted rounded" />
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-5 w-16 bg-muted rounded-full" />
              <div className="h-5 w-16 bg-muted rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
