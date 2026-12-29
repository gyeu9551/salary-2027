import * as React from "react";
import { cn } from "@/lib/utils";

export interface DataTableProps {
  columns: string[];
  rows: string[][];
  right?: number[];
  caption?: string;
  dense?: boolean;
  className?: string;
  maxHeight?: number;
}

export function DataTable({ columns, rows, right = [], caption, dense, className, maxHeight }: DataTableProps) {
  return (
    <div
      className={cn("overflow-auto rounded-md border border-line bg-card no-scrollbar", className)}
      style={maxHeight ? { maxHeight } : undefined}
    >
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="sticky top-0 z-[1] bg-surface">
          <tr>
            {columns.map((col, i) => (
              <th
                key={col}
                scope="col"
                className={cn(
                  "border-b border-line px-3 text-2xs font-semibold tracking-wider text-muted uppercase whitespace-nowrap",
                  dense ? "py-2" : "py-2.5",
                  right.includes(i) ? "text-right" : "text-left",
                )}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="odd:bg-transparent even:bg-surface/50 hover:bg-accent-soft/40">
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    "border-b border-line/70 px-3 text-ink-2 whitespace-nowrap",
                    dense ? "py-1.5" : "py-2.5",
                    right.includes(i) ? "text-right tnum" : "text-left",
                    i === 0 && "font-medium text-ink",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
