import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[];
  invalid?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, options, invalid, ...props },
  ref,
) {
  return (
    <div className={cn("relative", className)}>
      <select
        ref={ref}
        className={cn(
          "h-10 w-full appearance-none rounded-md border bg-card pl-3 pr-9 text-sm text-ink transition-colors",
          "focus:border-accent focus:ring-2 focus:ring-[var(--focus-ring)] focus:outline-none",
          invalid ? "border-danger" : "border-line hover:border-line-strong",
        )}
        aria-invalid={invalid || undefined}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
    </div>
  );
});
