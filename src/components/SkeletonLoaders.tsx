import { Skeleton } from '@/components/ui/skeleton';

export const IssueCardSkeleton = () => (
  <div className="liquid-glass rounded-3xl overflow-hidden">
    <Skeleton className="h-36 w-full rounded-none" />
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Skeleton className="w-6 h-6 rounded-lg" />
          <Skeleton className="w-16 h-4 rounded-full" />
        </div>
        <Skeleton className="w-16 h-5 rounded-full" />
      </div>
      <Skeleton className="w-3/4 h-4 rounded" />
      <Skeleton className="w-full h-3 rounded" />
      <Skeleton className="w-1/2 h-3 rounded" />
      <div className="flex items-center justify-between pt-2 border-t border-border/30">
        <div className="flex gap-2">
          <Skeleton className="w-12 h-6 rounded-lg" />
          <Skeleton className="w-12 h-6 rounded-lg" />
        </div>
        <Skeleton className="w-20 h-3 rounded" />
      </div>
    </div>
  </div>
);

export const IssueListSkeleton = ({ count = 3 }: { count?: number }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <IssueCardSkeleton key={i} />
    ))}
  </div>
);

export const MapSkeleton = () => (
  <div className="w-full h-full rounded-3xl overflow-hidden liquid-glass relative">
    <Skeleton className="w-full h-full" />
    <div className="absolute bottom-4 left-4 z-10 liquid-glass rounded-2xl p-3 space-y-2 w-36">
      <Skeleton className="w-12 h-3 rounded" />
      <Skeleton className="w-full h-3 rounded" />
      <Skeleton className="w-full h-3 rounded" />
      <Skeleton className="w-full h-3 rounded" />
    </div>
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
    </div>
  </div>
);
