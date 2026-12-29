/*!
 * Finboard — Scenario deltas
 * src/lib/delta.ts
 *
 * Pure helpers for the "difference vs baseline" row in the comparison table.
 */

export interface DeltaSummary {
  /** value − baseline (same unit as the metric's raw value). */
  diff: number;
  /** Percentage change vs baseline, or null when baseline is 0. */
  pct: number | null;
  direction: "up" | "down" | "flat";
}

export function computeDelta(value: number, baseline: number): DeltaSummary {
  const v = Number.isFinite(value) ? value : 0;
  const b = Number.isFinite(baseline) ? baseline : 0;
  const diff = v - b;
  const flat = Math.abs(diff) < 1e-9;
  const pct = !flat && Math.abs(b) > 1e-9 ? (diff / Math.abs(b)) * 100 : null;
  return {
    diff: flat ? 0 : diff,
    pct,
    direction: flat ? "flat" : diff > 0 ? "up" : "down",
  };
}

/** "+1,234", "−1,234" — sign is rendered with a true minus for negatives. */
export function signedNumber(value: number, format: (abs: number) => string): string {
  if (!Number.isFinite(value) || Math.abs(value) < 1e-9) return format(0);
  return `${value > 0 ? "+" : "−"}${format(Math.abs(value))}`;
}

/** "+12.4%" / "−3.1%" / "n/a" when there is no baseline. */
export function formatDeltaPercent(pct: number | null, format: (abs: number) => string): string {
  if (pct === null) return "n/a";
  if (Math.abs(pct) < 1e-9) return "0%";
  return `${pct > 0 ? "+" : "−"}${format(Math.abs(pct))}`;
}

export const DIRECTION_ARROW: Record<DeltaSummary["direction"], string> = {
  up: "▲",
  down: "▼",
  flat: "—",
};
