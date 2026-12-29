"use client";

import * as React from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { Button, buttonClasses } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl py-10">
      <div className="rounded-xl border border-line bg-card p-6 sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-soft text-danger">
          <Icon name="alert" size={20} />
        </span>
        <p className="eyebrow mt-5">Workspace error</p>
        <h1 className="display-md mt-2 text-ink">We couldn&apos;t load this part of your board.</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Your saved scenarios are still in this browser under <code className="rounded bg-surface px-1 py-0.5 font-mono text-2xs">finboard.scenarios.v1</code>.
          Try the action again, or go back to the board overview.
        </p>
        {error.digest && <p className="mt-2 font-mono text-2xs text-muted">Reference: {error.digest}</p>}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="primary" size="md" onClick={reset}>
            <Icon name="refresh" size={15} />
            Try again
          </Button>
          <Link href="/dashboard" className={buttonClasses({ variant: "secondary", size: "md" })}>
            Back to the board
          </Link>
          <Link href="/settings" className={buttonClasses({ variant: "ghost", size: "md" })}>
            Settings
          </Link>
        </div>
      </div>
      <div className="mt-6 space-y-3" aria-hidden="true">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
