"use client";

import * as React from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { Button, buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[80vh] flex-col">
      <header className="no-print border-b border-line">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/" className="text-sm text-muted transition-colors hover:text-ink">
              Back to site
            </Link>
          </div>
        </div>
      </header>
      <main id="main" className="container-page flex flex-1 flex-col items-center justify-center py-20 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-card text-danger">
          <Icon name="alert" size={22} />
        </span>
        <p className="eyebrow mt-6">Something went wrong</p>
        <h1 className="display-lg mt-2 max-w-xl text-ink">This page hit an unexpected error.</h1>
        <p className="mt-4 max-w-md text-base text-muted">
          Nothing you saved is lost — your scenarios stay in this browser. Try loading the page again, or head back to the
          calculators.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-2xs text-muted">Reference: {error.digest}</p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={reset}>
            <Icon name="refresh" size={15} />
            Try again
          </Button>
          <Link href="/calculators" className={buttonClasses({ variant: "secondary", size: "md" })}>
            Browse calculators
          </Link>
          <Link href="/" className={buttonClasses({ variant: "ghost", size: "md" })}>
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
