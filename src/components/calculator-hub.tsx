"use client";

import * as React from "react";
import Link from "next/link";
import {
  CALCULATORS,
  CATEGORY_META,
  summarize,
  type CalculatorCategory,
  type CalculatorDef,
} from "@/lib/calculators/registry";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/lib/use-prefs";
import { Icon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";

const CATEGORY_ORDER: (CalculatorCategory | "all")[] = ["all", "income", "borrowing", "saving", "business"];

function matches(def: CalculatorDef, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [def.name, def.shortName, def.tagline, def.description, CATEGORY_META[def.category].label, def.slug]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export function CalculatorHub() {
  // Subscribe: "At defaults" money strings are formatted with the active currency + locale.
  usePrefs();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string>("all");

  React.useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("category");
    if (param && CATEGORY_ORDER.includes(param as CalculatorCategory)) setCategory(param);
  }, []);

  const filtered = CALCULATORS.filter((c) => (category === "all" || c.category === category) && matches(c, query));

  const tabs = CATEGORY_ORDER.map((c) => ({
    value: c,
    label: c === "all" ? "All" : CATEGORY_META[c].label,
    count: c === "all" ? CALCULATORS.length : CALCULATORS.filter((x) => x.category === c).length,
  }));

  return (
    <div>
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Icon name="search" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search calculators — try “mortgage” or “tax”"
            aria-label="Search calculators"
            className="pl-9"
          />
        </div>
        <Tabs items={tabs} value={category} onChange={setCategory} ariaLabel="Calculator categories" className="max-w-full overflow-x-auto no-scrollbar" />
      </div>

      <p className="mt-6 text-xs text-muted" aria-live="polite">
        Showing <span className="tnum text-ink">{filtered.length}</span> of <span className="tnum text-ink">{CALCULATORS.length}</span> calculators
        {query && (
          <>
            {" "}for “<span className="text-ink">{query}</span>”
          </>
        )}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon="search"
          title="No calculators match that search"
          description="Try a shorter word like “tax”, “loan”, “save” or “invoice”, or clear the filters to see all ten."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="text-sm font-medium text-accent hover:underline"
            >
              Clear search and filters
            </button>
          }
        />
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((calc) => {
            const { primary } = summarize(calc.slug, calc.defaults);
            return (
              <li key={calc.slug}>
                <Link
                  href={`/calculators/${calc.slug}`}
                  className={cn(
                    "group flex h-full flex-col rounded-lg border border-line bg-card p-5 transition-all",
                    "hover:-translate-y-0.5 hover:border-accent-line hover:shadow-md",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-soft text-accent">
                      <Icon name={calc.icon} size={19} />
                    </span>
                    <Badge tone="outline">{CATEGORY_META[calc.category].label}</Badge>
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-ink transition-colors group-hover:text-accent">{calc.name}</h2>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{calc.tagline}</p>
                  <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-3.5">
                    <span className="min-w-0">
                      <span className="block text-2xs tracking-wide text-faint uppercase">At defaults</span>
                      <span className="tnum block truncate text-sm font-medium text-ink">
                        {primary ? `${primary.value} · ${primary.label}` : "—"}
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent">
                      Open <Icon name="arrowRight" size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
