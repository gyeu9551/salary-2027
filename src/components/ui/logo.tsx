import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" fill="var(--ink)" />
      <rect x="8" y="17" width="3.2" height="7" rx="1" fill="var(--bg)" />
      <rect x="14.4" y="12.5" width="3.2" height="11.5" rx="1" fill="var(--bg)" />
      <rect x="20.8" y="8" width="3.2" height="16" rx="1" fill="var(--accent)" />
    </svg>
  );
}

export function Logo({
  href = "/",
  className,
  showWordmark = true,
}: {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 text-ink", className)} aria-label="Finboard home">
      <LogoMark />
      {showWordmark && (
        <span className="text-[1.06rem] font-semibold tracking-[-0.02em]">
          finboard<span className="text-accent">.</span>
        </span>
      )}
    </Link>
  );
}
