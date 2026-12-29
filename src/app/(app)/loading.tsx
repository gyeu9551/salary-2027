import { Skeleton, SkeletonCard, SkeletonText } from "@/components/ui/skeleton";

export default function AppLoading() {
  return (
    <div aria-busy="true" aria-label="Loading workspace">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-9 w-72 max-w-full" />
      <SkeletonText lines={2} className="mt-4 max-w-lg" />
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}
