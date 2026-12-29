"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/use-session";
import { useToast } from "@/components/ui/toast";
import { Logo } from "@/components/ui/logo";
import { Icon } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { buttonClasses } from "@/components/ui/button";
import { AccountMenu } from "@/components/account-menu";

const NAV = [
  { href: "/calculators", label: "Calculators" },
  { href: "/solutions", label: "Solutions" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Journal" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { session, signOut } = useSession();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="site-header no-print sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-6">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-sm px-3 py-1.5 text-sm transition-colors",
                isActive(item.href) ? "bg-accent-soft font-medium text-accent" : "text-ink-2 hover:bg-surface hover:text-ink",
              )}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {session ? (
            <div className="hidden sm:block">
              <AccountMenu />
            </div>
          ) : (
            <span className="hidden sm:inline-flex">
              <Link href="/signin" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                Sign in
              </Link>
            </span>
          )}
          <span className="hidden sm:inline-flex">
            <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "sm" })}>
              Open dashboard
              <Icon name="arrowRight" size={14} />
            </Link>
          </span>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-card text-ink-2 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} size={18} />
          </button>
        </div>
      </div>

      {open && (
        <div id="site-mobile-menu" className="border-t border-line bg-bg md:hidden animate-fade-in">
          <nav aria-label="Mobile" className="container-page flex flex-col py-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-md px-3 py-2.5 text-sm",
                  isActive(item.href) ? "bg-accent-soft font-medium text-accent" : "text-ink-2",
                )}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
                <Icon name="chevronRight" size={15} className="text-faint" />
              </Link>
            ))}
            {session && (
              <div className="mt-2 flex items-center gap-3 border-t border-line px-3 pt-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                  {session.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{session.name}</span>
                  <span className="block truncate text-2xs text-muted">{session.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setOpen(false);
                    toast({ title: "Signed out", description: "You are browsing as a guest." });
                    router.push("/");
                  }}
                  className="text-xs font-medium text-danger hover:underline"
                >
                  Sign out
                </button>
              </div>
            )}
            <div className="mt-2 flex gap-2 border-t border-line pt-3">
              {!session && (
                <Link href="/signin" className={buttonClasses({ variant: "secondary", size: "md", className: "flex-1" })}>
                  Sign in
                </Link>
              )}
              <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "md", className: "flex-1" })}>
                Open dashboard
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
