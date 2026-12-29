"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo, LogoMark } from "@/components/ui/logo";
import { Icon } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { buttonClasses } from "@/components/ui/button";
import { SAMPLE_WORKSPACE } from "@/lib/scenarios";

const PRIMARY = [
  { href: "/dashboard", label: "Overview", icon: "grid", exact: true },
  { href: "/dashboard/new", label: "New scenario", icon: "plus" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

const SECONDARY = [
  { href: "/calculators", label: "All calculators", icon: "calculator" },
  { href: "/", label: "Back to site", icon: "arrowLeft" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-6">
      <div>
        <p className="eyebrow px-3 pb-2">Workspace</p>
        <ul className="space-y-0.5">
          {PRIMARY.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  isActive(item.href, item.exact) ? "bg-accent-soft font-medium text-accent" : "text-ink-2 hover:bg-card hover:text-ink",
                )}
                aria-current={isActive(item.href, item.exact) ? "page" : undefined}
              >
                <Icon name={item.icon} size={17} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="eyebrow px-3 pb-2">Explore</p>
        <ul className="space-y-0.5">
          {SECONDARY.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-card hover:text-ink"
              >
                <Icon name={item.icon} size={17} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto space-y-3">
        <div className="rounded-lg border border-line bg-card p-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
              NA
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{SAMPLE_WORKSPACE.owner}</p>
              <p className="truncate text-2xs text-muted">{SAMPLE_WORKSPACE.business}</p>
            </div>
          </div>
        </div>
        <Link href="/dashboard/new" className={buttonClasses({ variant: "primary", size: "md", className: "w-full" })}>
          <Icon name="plus" size={16} />
          New scenario
        </Link>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <LogoMark size={24} />
          <span className="text-sm font-semibold">Dashboard</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-card text-ink-2"
          >
            <Icon name={open ? "close" : "menu"} size={18} />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-30 md:hidden" role="presentation">
          <div className="absolute inset-0 bg-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute top-14 bottom-0 left-0 flex w-[264px] flex-col border-r border-line bg-surface p-4 shadow-lg animate-fade-in">
            {nav}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface/70 p-4 md:flex">
        <div className="mb-6 flex items-center justify-between px-1">
          <Logo href="/" />
          <ThemeToggle />
        </div>
        {nav}
      </aside>
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <AppSidebar />
      <main id="main" className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        {children}
      </main>
    </div>
  );
}
