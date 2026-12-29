import * as React from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Icon } from "@/components/ui/icons";

const POINTS = [
  { icon: "calculator", title: "10 calculators", body: "Income, borrowing, saving and business maths in one engine." },
  { icon: "layers", title: "One scenario board", body: "Save any result, compare up to three side by side." },
  { icon: "lock", title: "Stored in your browser", body: "No account is needed — the board never leaves this device." },
];

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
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

      <main id="main" className="flex-1">
        <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:py-20">
          <div className="order-2 hidden lg:order-1 lg:block">
            <p className="eyebrow mb-4">Finboard accounts</p>
            <h2 className="display-lg max-w-md text-ink">One board for every number that matters.</h2>
            <ul className="mt-10 space-y-5">
              {POINTS.map((p) => (
                <li key={p.title} className="flex gap-4 border-t border-line pt-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
                    <Icon name={p.icon} size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{p.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{p.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="order-1 mx-auto w-full max-w-md lg:order-2">
            <div className="rounded-xl border border-line bg-card p-6 shadow-sm sm:p-8">
              <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
              {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
              <div className="mt-6">{children}</div>
            </div>
            {footer && <div className="mt-5 text-center text-sm text-muted">{footer}</div>}
            <p className="mt-3 text-center text-2xs text-faint">
              Demo template — no real account is created and no password is sent anywhere.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
