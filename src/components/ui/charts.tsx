import * as React from "react";
import { cn } from "@/lib/utils";
import { compactDisplayMoney, formatDisplayNumber } from "@/lib/prefs";

/* ------------------------------------------------------------------ *
 *  Finboard chart engine — zero dependencies, hand-drawn SVG.
 *  Colours come from --chart-1…5 so light/dark themes stay in sync.
 * ------------------------------------------------------------------ */

export const toneVar = (tone: number): string => `var(--chart-${((tone - 1) % 5) + 1})`;

/* ------------------------------ Donut ------------------------------ */

export interface DonutSegment {
  label: string;
  value: number;
  tone: number;
}

export function DonutChart({
  segments,
  centerLabel,
  centerValue,
  size = 176,
  thickness = 15,
  legend = true,
  formatValue = (v: number) => compactDisplayMoney(v),
  className,
}: {
  segments: DonutSegment[];
  centerLabel?: string;
  centerValue?: string;
  size?: number;
  thickness?: number;
  legend?: boolean;
  formatValue?: (v: number) => string;
  className?: string;
}) {
  const clean = segments.filter((s) => Number.isFinite(s.value) && s.value > 0);
  const total = clean.reduce((sum, s) => sum + s.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-4", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={centerLabel ? `${centerLabel} breakdown` : "Breakdown chart"}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--chart-track)" strokeWidth={thickness} />
          {total > 0 &&
            clean.map((s, i) => {
              const frac = s.value / total;
              const len = Math.max(0, frac * c - (clean.length > 1 ? 2 : 0));
              const dash = `${len} ${c - len}`;
              const dashOffset = -offset;
              offset += frac * c;
              return (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={toneVar(s.tone)}
                  strokeWidth={thickness}
                  strokeDasharray={dash}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                >
                  <title>{`${s.label}: ${formatValue(s.value)}`}</title>
                </circle>
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          {centerValue && <span className="tnum text-lg font-semibold text-ink">{centerValue}</span>}
          {centerLabel && <span className="text-2xs tracking-wide text-muted uppercase">{centerLabel}</span>}
        </div>
      </div>
      {legend && (
        <ul className="min-w-[150px] flex-1 space-y-2">
          {clean.map((s) => (
            <li key={s.label} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: toneVar(s.tone) }} />
              <span className="flex-1 truncate text-ink-2">{s.label}</span>
              <span className="tnum text-ink">{formatValue(s.value)}</span>
              <span className="tnum w-11 text-right text-xs text-muted">
                {total > 0 ? `${formatDisplayNumber((s.value / total) * 100, { decimals: 1 })}%` : "—"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------------------- Line chart ---------------------------- */

export interface LineSeries {
  name: string;
  tone: number;
  points: { x: number; y: number }[];
}

function niceMax(value: number): number {
  if (value <= 0) return 1;
  const exp = Math.floor(Math.log10(value));
  const base = Math.pow(10, exp);
  const steps = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  for (const s of steps) {
    if (value <= s * base) return s * base;
  }
  return 10 * base;
}

export function LineChart({
  series,
  xLabel,
  height = 240,
  yFormat = (v: number) => compactDisplayMoney(v),
  showLegend = true,
  showArea = true,
  className,
}: {
  series: LineSeries[];
  xLabel: (x: number) => string;
  height?: number;
  yFormat?: (v: number) => string;
  showLegend?: boolean;
  showArea?: boolean;
  className?: string;
}) {
  const W = 640;
  const H = height;
  const padL = 58;
  const padR = 14;
  const padT = 14;
  const padB = 28;

  const all = series.flatMap((s) => s.points);
  if (all.length === 0) {
    return <div className="flex h-40 items-center justify-center text-sm text-muted">No data to chart yet.</div>;
  }
  const xs = all.map((p) => p.x);
  const ys = all.map((p) => p.y);
  const xMin = Math.min(...xs);
  const xMaxRaw = Math.max(...xs);
  const xMax = xMaxRaw === xMin ? xMin + 1 : xMaxRaw;
  const yMinRaw = Math.min(0, ...ys);
  const yMaxRaw = Math.max(...ys);
  const yMax = niceMax(yMaxRaw <= 0 ? 1 : yMaxRaw);
  const yMin = yMinRaw < 0 ? -niceMax(Math.abs(yMinRaw)) : 0;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const sy = (y: number) => padT + (1 - (y - yMin) / (yMax - yMin)) * (H - padT - padB);

  const yTickCount = 4;
  const yTicks = Array.from({ length: yTickCount + 1 }, (_, i) => yMin + ((yMax - yMin) * i) / yTickCount);
  const xTickCount = Math.min(5, Math.max(2, Math.round((W - padL - padR) / 130)));
  const xTicks = Array.from({ length: xTickCount + 1 }, (_, i) => xMin + ((xMax - xMin) * i) / xTickCount);

  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Projection chart">
        {yTicks.map((t, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={sy(t)} y2={sy(t)} stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={padL - 8} y={sy(t) + 3.5} textAnchor="end" fontSize={10.5} fill="var(--muted)" className="tnum">
              {yFormat(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t, i) => (
          <text
            key={i}
            x={sx(t)}
            y={H - 8}
            textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
            fontSize={10.5}
            fill="var(--muted)"
          >
            {xLabel(t)}
          </text>
        ))}
        {series.map((s, si) => {
          if (s.points.length === 0) return null;
          const pts = s.points.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`);
          const d = `M${pts.join(" L")}`;
          const last = s.points[s.points.length - 1];
          const areaD = `${d} L${sx(last.x).toFixed(1)},${sy(Math.max(yMin, 0)).toFixed(1)} L${sx(s.points[0].x).toFixed(1)},${sy(Math.max(yMin, 0)).toFixed(1)} Z`;
          return (
            <g key={s.name}>
              {showArea && si === 0 && series.length >= 1 && (
                <path d={areaD} fill={toneVar(s.tone)} fillOpacity={0.07} stroke="none" />
              )}
              <path d={d} fill="none" stroke={toneVar(s.tone)} strokeWidth={si === 0 ? 2.2 : 1.6} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={si > 0 ? "5 4" : undefined} />
              <circle cx={sx(last.x)} cy={sy(last.y)} r={3.6} fill={toneVar(s.tone)} stroke="var(--card)" strokeWidth={1.5} />
            </g>
          );
        })}
      </svg>
      {showLegend && series.length > 0 && (
        <ul className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
          {series.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <span
                className="h-0.5 w-4 rounded-full"
                style={{
                  background: s.tone ? toneVar(s.tone) : undefined,
                  backgroundImage: `repeating-linear-gradient(90deg, ${toneVar(s.tone)} 0 5px, transparent 5px 9px)`,
                }}
              />
              {s.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ----------------------------- Bar chart ---------------------------- */

export function BarChart({
  bars,
  formatValue = (v: number) => compactDisplayMoney(v),
  className,
}: {
  bars: { label: string; value: number; caption?: string }[];
  formatValue?: (v: number) => string;
  className?: string;
}) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  if (bars.length === 0) return null;
  return (
    <ul className={cn("space-y-2.5", className)}>
      {bars.map((b, i) => (
        <li key={b.label} className="grid grid-cols-[52px_1fr_auto] items-center gap-3 text-sm">
          <span className="tnum text-right font-medium text-ink">{b.label}</span>
          <span className="relative block h-5 overflow-hidden rounded-xs bg-[var(--chart-track)]">
            <span
              className="absolute inset-y-0 left-0 rounded-xs"
              style={{ width: `${Math.max(2, (b.value / max) * 100)}%`, background: toneVar(((i % 5) + 1)) }}
            />
          </span>
          <span className="tnum w-24 text-right text-xs text-ink-2" title={b.caption}>
            {formatValue(b.value)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ----------------------------- Sparkline ---------------------------- */

export function Sparkline({
  points,
  tone = 1,
  width = 120,
  height = 34,
  className,
}: {
  points: { x: number; y: number }[];
  tone?: number;
  width?: number;
  height?: number;
  className?: string;
}) {
  if (points.length < 2) return null;
  const ys = points.map((p) => p.y);
  const min = Math.min(...ys);
  const max = Math.max(...ys);
  const span = max - min || 1;
  const step = width / (points.length - 1);
  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(height - 3 - ((p.y - min) / span) * (height - 6)).toFixed(1)}`)
    .join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden="true">
      <path d={`${d} L${width},${height} L0,${height} Z`} fill={toneVar(tone)} fillOpacity={0.08} />
      <path d={d} fill="none" stroke={toneVar(tone)} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
