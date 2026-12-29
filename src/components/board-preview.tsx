"use client";

import * as React from "react";
import Link from "next/link";
import { CALCULATORS, summarize } from "@/lib/calculators/registry";
import { SEED_SCENARIOS } from "@/lib/scenarios";
import { usePrefs } from "@/lib/use-prefs";
import { Icon } from "@/components/ui/icons";
import { Sparkline } from "@/components/ui/charts";

/** Live sample board shown in the home hero — recalculated in the active currency/locale. */
export function BoardPreview() {
  usePrefs();
  const rows = SEED_SCENARIOS.map((s, i) => {
    const def = CALCULATORS.find((c) => c.slug === s.calculator)!;
    const { primary } = summarize(s.calculator, s.inputs);
    return { scenario: s, def, primary, index: i };
  });

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          <span className="eyebrow text-ink-2">Scenario board</span>
        </div>
        <span className="tnum text-2xs text-faint">Alvarez Studio · Dec 2026</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map(({ scenario, def, primary }) => (
          <li key={scenario.id} className="grid grid-cols-[36px_1fr_auto] items-center gap-4 px-5 py-3.5 sm:px-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-accent">
              <Icon name={def.icon} size={17} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{scenario.name}</p>
              <p className="truncate text-xs text-muted">
                {def.shortName}
                {primary?.hint ? ` · ${primary.hint}` : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="tnum text-base font-semibold text-ink">{primary?.value ?? "—"}</p>
              <p className="text-2xs text-faint">{primary?.label}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3">
        <span className="flex items-center gap-2 text-xs text-muted">
          <Sparkline points={[3, 5, 4, 6, 7, 9, 8, 11].map((y, x) => ({ x, y }))} width={64} height={22} />
          Saved in your browser
        </span>
        <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
          Open dashboard <Icon name="arrowRight" size={13} />
        </Link>
      </div>
    </div>
  );
}
