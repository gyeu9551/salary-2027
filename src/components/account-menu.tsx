"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { initials } from "@/lib/auth";
import { useSession } from "@/lib/use-session";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";

/**
 * Signed-in account menu (demo session in localStorage).
 * Renders nothing when signed out — callers show their own Sign in link.
 */
export function AccountMenu({ variant = "header" }: { variant?: "header" | "sidebar" }) {
  const router = useRouter();
  const { toast } = useToast();
  const { session, signOut } = useSession();
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const menuId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    // Focus first item when opening from the keyboard
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!session) return null;

  function handleSignOut() {
    signOut();
    setOpen(false);
    toast({ title: "Signed out", description: "You are browsing as a guest. Your scenarios stay in this browser." });
    router.push("/");
  }

  const avatar = (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
      {initials(session.name)}
    </span>
  );

  return (
    <div ref={rootRef} className={cn("relative", variant === "sidebar" && "w-full")}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu — ${session.name}`}
        className={cn(
          "flex items-center gap-2.5 rounded-md text-left transition-colors",
          variant === "header"
            ? "h-9 border border-line bg-card px-2 pr-2.5 hover:border-line-strong"
            : "w-full border border-line bg-card p-3 hover:border-line-strong",
        )}
      >
        {avatar}
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-ink">{session.name}</span>
          {variant === "sidebar" && <span className="block truncate text-2xs text-muted">{session.email}</span>}
        </span>
        {variant === "header" && <span className="hidden max-w-[90px] truncate text-xs text-muted lg:inline">{session.name.split(" ")[0]}</span>}
        <Icon name="chevronDown" size={14} className={cn("ml-auto shrink-0 text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account"
          className={cn(
            "absolute z-50 w-60 overflow-hidden rounded-lg border border-line bg-card p-1.5 shadow-lg animate-fade-in",
            variant === "header" ? "right-0 top-full mt-1.5" : "bottom-full left-0 mb-1.5",
          )}
        >
          <div className="border-b border-line px-2.5 pb-2.5 pt-1.5">
            <p className="truncate text-sm font-medium text-ink">{session.name}</p>
            <p className="truncate text-2xs text-muted">{session.email}</p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-pill border border-line px-2 py-0.5 text-2xs text-muted">
              <Icon name="lock" size={10} /> Demo session · stored locally
            </span>
          </div>
          <div className="py-1">
            <Link
              href="/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm text-ink-2 transition-colors hover:bg-surface hover:text-ink focus-visible:bg-surface"
            >
              <Icon name="grid" size={15} /> Dashboard
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm text-ink-2 transition-colors hover:bg-surface hover:text-ink focus-visible:bg-surface"
            >
              <Icon name="settings" size={15} /> Settings
            </Link>
          </div>
          <div className="border-t border-line pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm text-danger transition-colors hover:bg-danger-soft focus-visible:bg-danger-soft"
            >
              <Icon name="signout" size={15} /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
