import * as React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn("skeleton h-4 w-full", className)} {...props} />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton h-3" style={{ width: i === lines - 1 ? "60%" : "100%" }} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("surface-card space-y-4 p-5", className)} aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="skeleton h-9 w-9 rounded-md" />
        <div className="flex-1 space-y-1.5">
          <div className="skeleton h-3 w-1/2" />
          <div className="skeleton h-2.5 w-1/3" />
        </div>
      </div>
      <div className="skeleton h-9 w-2/3" />
      <div className="skeleton h-2.5 w-full" />
    </div>
  );
}
