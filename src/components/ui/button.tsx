import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-accent-ink hover:bg-accent-hover border border-transparent shadow-xs",
  secondary: "bg-card text-ink border border-line-strong hover:border-ink-2 hover:bg-surface shadow-xs",
  outline: "bg-transparent text-ink border border-line hover:border-line-strong hover:bg-card",
  ghost: "bg-transparent text-ink-2 hover:text-ink hover:bg-accent-soft border border-transparent",
  danger: "bg-danger text-[var(--danger-ink)] hover:opacity-90 border border-transparent",
  link: "bg-transparent text-accent underline-offset-4 hover:underline px-0 h-auto",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-sm",
  md: "h-10 px-4 text-sm gap-2 rounded-md",
  lg: "h-12 px-6 text-base gap-2 rounded-md",
  icon: "h-9 w-9 rounded-md justify-center",
};

export function buttonClasses(opts: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}): string {
  const { variant = "primary", size = "md", className } = opts;
  return cn(
    "inline-flex items-center justify-center font-medium whitespace-nowrap transition-colors duration-150 select-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    "disabled:opacity-45 disabled:pointer-events-none",
    variant !== "link" && sizes[size],
    variants[variant],
    className,
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", className, type = "button", ...props },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClasses({ variant, size, className })} {...props} />;
});
