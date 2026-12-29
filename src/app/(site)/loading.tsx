import { Skeleton, SkeletonText } from "@/components/ui/skeleton";

export default function SiteLoading() {
  return (
    <div className="container-page py-12 lg:py-16" aria-busy="true" aria-label="Loading page">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-10 w-2/3 max-w-lg" />
      <SkeletonText lines={2} className="mt-4 max-w-xl" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="surface-card space-y-3 p-5">
            <Skeleton className="h-9 w-9 rounded-md" />
            <Skeleton className="h-4 w-2/3" />
            <SkeletonText lines={2} />
          </div>
        ))}
      </div>
    </div>
  );
}
