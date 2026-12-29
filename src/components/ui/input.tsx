import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  invalid?: boolean;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, prefix, suffix, ...props },
  ref,
) {
  if (prefix !== undefined || suffix !== undefined) {
    return (
      <div
        className={cn(
          "flex h-10 items-center rounded-md border bg-card text-sm transition-colors",
          "focus-within:border-accent focus-within:ring-2 focus-within:ring-[var(--focus-ring)]",
          invalid ? "border-danger" : "border-line hover:border-line-strong",
          className,
        )}
      >
        {prefix !== undefined && <span className="pl-3 pr-1 text-muted tnum select-none">{prefix}</span>}
        <input
          ref={ref}
          inputMode="decimal"
          className="h-full w-full min-w-0 bg-transparent px-2 text-ink tnum outline-none placeholder:text-faint disabled:opacity-50"
          aria-invalid={invalid || undefined}
          {...props}
        />
        {suffix !== undefined && <span className="pl-1 pr-3 text-muted tnum select-none">{suffix}</span>}
      </div>
    );
  }
  return (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-md border bg-card px-3 text-sm text-ink placeholder:text-faint transition-colors",
        "focus:border-accent focus:ring-2 focus:ring-[var(--focus-ring)] focus:outline-none",
        "disabled:opacity-50",
        invalid ? "border-danger" : "border-line hover:border-line-strong",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
});

export interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Field({ label, htmlFor, hint, error, optional, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs font-medium tracking-wide text-ink-2">
          {label}
          {optional && <span className="ml-1.5 font-normal text-faint">optional</span>}
        </label>
      </div>
      {children}
      {error ? (
        <p className="text-2xs text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-2xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
