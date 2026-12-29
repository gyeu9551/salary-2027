import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-b border-line pb-8", className)}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="display-lg text-ink">{title}</h1>
          {description && <p className="mt-4 max-w-xl text-base text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  className,
  align = "left",
}: {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-2xl text-center", className)}>
      {(index || eyebrow) && (
        <p className="eyebrow mb-3 flex items-center gap-2.5" style={align === "center" ? { justifyContent: "center" } : undefined}>
          {index && <span className="tnum text-accent">{index}</span>}
          {index && eyebrow && <span className="h-px w-5 bg-line-strong" aria-hidden="true" />}
          {eyebrow}
        </p>
      )}
      <h2 className="display-md text-ink">{title}</h2>
      {description && <p className="mt-3 max-w-xl text-base text-muted" style={align === "center" ? { marginInline: "auto" } : undefined}>{description}</p>}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "default",
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: "default" | "accent";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="eyebrow">{label}</span>
      <span className={cn("tnum text-2xl font-semibold tracking-tight", tone === "accent" ? "text-accent" : "text-ink")}>{value}</span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

export function Note({ children, tone = "info", className }: { children: React.ReactNode; tone?: "info" | "warn"; className?: string }) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-md border px-4 py-3 text-sm",
        tone === "info" ? "border-line bg-surface text-ink-2" : "border-[var(--warn)]/30 bg-warn-soft text-warn",
        className,
      )}
    >
      <Icon name={tone === "warn" ? "alert" : "info"} size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
