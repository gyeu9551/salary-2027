"use client";

import * as React from "react";
import Link from "next/link";
import {
  CALCULATORS,
  CALCULATOR_MAP,
  CATEGORY_META,
  computeView,
  summarize,
  type CalculatorCategory,
} from "@/lib/calculators/registry";
import {
  STORAGE_EVENT,
  clearScenarios,
  deleteScenario,
  loadSampleBoard,
  newScenarioId,
  readScenarios,
  relativeDate,
  replaceScenarios,
  restoreScenario,
  upsertScenario,
  type Scenario,
} from "@/lib/scenarios";
import {
  compactDisplayMoney,
  formatAmount,
  formatDisplayMoney,
  formatDisplayNumber,
} from "@/lib/prefs";
import { usePrefs } from "@/lib/use-prefs";
import { computeDelta, DIRECTION_ARROW } from "@/lib/delta";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { BarChart, Sparkline } from "@/components/ui/charts";
import { PageHeader } from "@/components/ui/typography";
import { useToast } from "@/components/ui/toast";

const CATEGORIES: (CalculatorCategory | "all")[] = ["all", "income", "borrowing", "saving", "business"];

function formatInputValue(type: string, value: unknown): string {
  if (Array.isArray(value)) return `${value.length} line items`;
  if (type === "money") return formatDisplayMoney(Number(value || 0), { decimals: 0 });
  if (type === "percent") return `${value}%`;
  return String(value);
}

/** Currency-aware delta label for the comparison table (same-calculator scenarios). */
function formatPrimaryDelta(
  value: number,
  baseline: number,
  unit: string | undefined,
  rawCurrency: string | undefined,
): { label: string; pct: string; direction: "up" | "down" | "flat" } {
  const d = computeDelta(value, baseline);
  const abs = Math.abs(d.diff);
  let amount: string;
  if (unit === "percent") {
    amount = `${formatDisplayNumber(abs, { decimals: 1 })} pts`;
  } else if (unit === "months") {
    amount = `${formatDisplayNumber(abs, { decimals: 0 })} mo`;
  } else if (unit === "currency") {
    amount = rawCurrency
      ? formatAmount(abs, rawCurrency, { decimals: 0 })
      : formatDisplayMoney(abs, { decimals: 0 });
  } else {
    amount = formatDisplayNumber(abs, { decimals: 1 });
  }
  const sign = d.direction === "up" ? "+" : d.direction === "down" ? "−" : "";
  const pct =
    d.pct === null
      ? d.direction === "flat"
        ? "0%"
        : "n/a"
      : `${d.pct > 0 ? "+" : d.pct < 0 ? "−" : ""}${formatDisplayNumber(Math.abs(d.pct), { decimals: 1 })}%`;
  return {
    label: d.direction === "flat" ? "No change" : `${sign}${amount}`,
    pct,
    direction: d.direction,
  };
}

export function DashboardClient() {
  const { toast } = useToast();
  // Re-render money strings when the display currency or locale changes in Settings.
  usePrefs();
  const [scenarios, setScenarios] = React.useState<Scenario[] | null>(null);
  const [category, setCategory] = React.useState<string>("all");
  const [compareIds, setCompareIds] = React.useState<string[]>([]);
  const [showCompare, setShowCompare] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<Scenario | null>(null);
  const [resetOpen, setResetOpen] = React.useState(false);

  React.useEffect(() => {
    const sync = () => setScenarios(readScenarios());
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORAGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const list = scenarios ?? [];
  const filtered = list.filter((s) => {
    if (category === "all") return true;
    return CALCULATOR_MAP[s.calculator]?.category === category;
  });

  const compareSet = new Set(compareIds);
  const compareList = compareIds.map((id) => list.find((s) => s.id === id)).filter(Boolean) as Scenario[];

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast({ title: "Compare up to 3 scenarios", description: "Unselect one to add another." });
        return prev;
      }
      return [...prev, id];
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    const index = list.findIndex((s) => s.id === removed.id);
    deleteScenario(removed.id);
    setCompareIds((prev) => prev.filter((x) => x !== removed.id));
    setDeleteTarget(null);
    toast({
      title: "Scenario deleted",
      description: `“${removed.name}” was removed from your board.`,
      tone: "danger",
      action: {
        label: "Undo",
        onClick: () => {
          restoreScenario(removed, index);
          toast({ title: "Scenario restored", description: `“${removed.name}” is back on your board.`, tone: "positive" });
        },
      },
    });
  }

  function duplicate(s: Scenario) {
    const now = new Date().toISOString();
    upsertScenario({ ...s, id: newScenarioId(), name: `${s.name} (copy)`, createdAt: now, updatedAt: now });
    toast({ title: "Scenario duplicated", description: `${s.name} (copy)` });
  }

  function loadSamples() {
    loadSampleBoard();
    toast({ title: "Sample board loaded", description: "Four scenarios for Alvarez Studio are ready to explore.", tone: "positive" });
  }

  const tabItems = CATEGORIES.map((c) => ({
    value: c,
    label: c === "all" ? "All" : CATEGORY_META[c].label,
    count: c === "all" ? list.length : list.filter((s) => CALCULATOR_MAP[s.calculator]?.category === c).length,
  }));

  const hasSeeds = list.some((s) => s.id.startsWith("seed-"));

  /* ---------------------------------------------------------- Loading */
  if (scenarios === null) {
    return (
      <div>
        <PageHeader eyebrow="Dashboard" title="Your scenario board" description="Saved calculations, ready to compare." />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading scenarios">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------ Empty */
  if (list.length === 0) {
    return (
      <div>
        <PageHeader
          eyebrow="Dashboard"
          title="Your scenario board"
          description="Pin any calculation as a named scenario. Compare up to three at a time — everything is stored in this browser."
        />
        <EmptyState
          className="mt-10"
          icon="layers"
          title="Your board is empty"
          description="Save a calculation from any of the ten calculators, or load the four sample scenarios to see how a board works."
          action={
            <>
              <Button variant="primary" size="md" onClick={loadSamples}>
                <Icon name="spark" size={15} />
                Load sample board
              </Button>
              <Link href="/calculators" className={buttonClasses({ variant: "secondary", size: "md" })}>
                Browse calculators
              </Link>
            </>
          }
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { icon: "calculator", title: "1 · Calculate", body: "Open a calculator and adjust the inputs." },
            { icon: "bookmark", title: "2 · Save", body: "Name the scenario and pin it to your board." },
            { icon: "compare", title: "3 · Compare", body: "Select two or three to compare side by side." },
          ].map((s) => (
            <div key={s.title} className="rounded-lg border border-line bg-surface p-4">
              <Icon name={s.icon} size={17} className="text-accent" />
              <p className="mt-2 text-sm font-medium text-ink">{s.title}</p>
              <p className="mt-1 text-xs text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ----------------------------------------------------------- Loaded */
  const lastUpdated = list.reduce((latest, s) => (s.updatedAt > latest ? s.updatedAt : latest), list[0]?.updatedAt ?? "");
  const calculatorsUsed = new Set(list.map((s) => s.calculator)).size;
  const sameCalculator = compareList.length >= 2 && new Set(compareList.map((s) => s.calculator)).size === 1;
  const baseline = compareList[0];
  const baselinePrimary = baseline ? summarize(baseline.calculator, baseline.inputs).primary : null;

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="Your scenario board"
        description="Every saved calculation in one place. Open a scenario for its full breakdown, or select up to three to compare."
        actions={
          <>
            {!hasSeeds && (
              <Button variant="ghost" size="md" onClick={loadSamples}>
                <Icon name="spark" size={15} />
                Add sample scenarios
              </Button>
            )}
            <Link href="/dashboard/new" className={buttonClasses({ variant: "primary", size: "md" })}>
              <Icon name="plus" size={16} />
              New scenario
            </Link>
          </>
        }
      />

      {/* Summary strip */}
      <dl className="mt-6 grid grid-cols-2 gap-y-5 border-b border-line pb-6 sm:grid-cols-4 sm:divide-x sm:divide-line">
        <div className="sm:pr-6">
          <dt className="eyebrow">Saved scenarios</dt>
          <dd className="tnum mt-1 text-2xl font-semibold text-ink">{list.length}</dd>
        </div>
        <div className="sm:px-6">
          <dt className="eyebrow">Calculators in use</dt>
          <dd className="tnum mt-1 text-2xl font-semibold text-ink">
            {calculatorsUsed}
            <span className="text-sm font-normal text-faint"> / {CALCULATORS.length}</span>
          </dd>
        </div>
        <div className="sm:px-6">
          <dt className="eyebrow">Last updated</dt>
          <dd className="mt-1 text-2xl font-semibold text-ink sm:text-lg sm:leading-8">{relativeDate(lastUpdated)}</dd>
        </div>
        <div className="sm:pl-6">
          <dt className="eyebrow">Selected to compare</dt>
          <dd className="tnum mt-1 text-2xl font-semibold text-accent">
            {compareIds.length}
            <span className="text-sm font-normal text-faint"> / 3</span>
          </dd>
        </div>
      </dl>

      {/* Filter + compare bar */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs items={tabItems} value={category} onChange={setCategory} ariaLabel="Filter scenarios by category" className="max-w-full overflow-x-auto no-scrollbar" />
        <div className="flex items-center gap-2">
          <Button
            variant={showCompare ? "secondary" : "primary"}
            size="sm"
            disabled={compareIds.length < 2}
            onClick={() => setShowCompare((v) => !v)}
            title={compareIds.length < 2 ? "Select at least two scenarios to compare" : undefined}
          >
            <Icon name="compare" size={15} />
            {showCompare ? "Hide comparison" : `Compare (${compareIds.length})`}
          </Button>
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setCompareIds([]);
                setShowCompare(false);
              }}
              className="text-xs text-muted hover:text-ink"
            >
              Clear selection
            </button>
          )}
        </div>
      </div>

      {/* Comparison panel */}
      {showCompare && compareList.length >= 2 && (
        <section aria-label="Scenario comparison" className="mt-5 rounded-xl border border-accent-line bg-card p-5 animate-fade-up sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-accent">Comparison</p>
              <h2 className="mt-1 text-lg font-semibold text-ink">
                {compareList.length} scenarios, side by side
              </h2>
            </div>
            <Badge tone={sameCalculator ? "accent" : "neutral"}>
              {sameCalculator ? "Same calculator — headline values charted with deltas" : "Different calculators — context compared, not headline values"}
            </Badge>
          </div>

          <div className="mt-5 overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="w-36 border-b border-line py-2 pr-4 text-left text-2xs font-semibold tracking-wider text-muted uppercase">Scenario</th>
                  {compareList.map((s) => (
                    <th key={s.id} className="border-b border-line px-4 py-2 text-left text-sm font-semibold text-ink">
                      <span className="block truncate">{s.name}</span>
                      <span className="block text-2xs font-normal text-muted">{CALCULATOR_MAP[s.calculator]?.shortName}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(["Headline result", ...(sameCalculator ? ["Delta vs baseline"] : []), "Context", "Note", "Updated"] as string[]).map(
                  (rowLabel) => (
                    <tr key={rowLabel} className={rowLabel === "Delta vs baseline" ? "bg-accent-soft/30" : undefined}>
                      <td className="border-b border-line/70 py-3 pr-4 align-top text-xs tracking-wide text-muted uppercase">
                        {rowLabel === "Delta vs baseline" ? "Δ vs baseline" : rowLabel}
                      </td>
                      {compareList.map((s, colIndex) => {
                        const sum = summarize(s.calculator, s.inputs);
                        const primary = sum.primary;
                        if (rowLabel === "Delta vs baseline") {
                          if (colIndex === 0) {
                            return (
                              <td key={s.id} className="border-b border-line/70 px-4 py-3 align-top">
                                <span className="text-sm text-muted">Baseline — first selected</span>
                              </td>
                            );
                          }
                          const d = formatPrimaryDelta(
                            primary?.raw ?? 0,
                            baselinePrimary?.raw ?? 0,
                            primary?.unit,
                            primary?.rawCurrency,
                          );
                          return (
                            <td key={s.id} className="border-b border-line/70 px-4 py-3 align-top">
                              <span className="tnum flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-ink">
                                <span aria-hidden="true" className="text-2xs text-accent">
                                  {DIRECTION_ARROW[d.direction]}
                                </span>
                                <span>{d.label}</span>
                                <span className="tnum text-2xs font-normal text-muted">{d.pct}</span>
                              </span>
                              <span className="sr-only">Difference compared with {baseline?.name}</span>
                            </td>
                          );
                        }
                        return (
                          <td key={s.id} className="border-b border-line/70 px-4 py-3 align-top">
                            {rowLabel === "Headline result" && (
                              <>
                                <span className="tnum block text-lg font-semibold text-ink">{primary?.value ?? "—"}</span>
                                <span className="text-2xs text-muted">{primary?.label}</span>
                              </>
                            )}
                            {rowLabel === "Context" && (
                              <>
                                <span className="block text-sm text-ink-2">{primary?.hint ?? "—"}</span>
                                <span className="text-2xs text-muted">{sum.metrics[1]?.label}: {sum.metrics[1]?.value ?? "—"}</span>
                              </>
                            )}
                            {rowLabel === "Note" && <span className="text-sm text-ink-2">{s.note ?? "—"}</span>}
                            {rowLabel === "Updated" && <span className="text-sm text-muted">{relativeDate(s.updatedAt)}</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>

          {sameCalculator && (
            <div className="mt-6 max-w-2xl">
              <p className="eyebrow mb-3">Headline value</p>
              <BarChart
                bars={compareList.map((s) => {
                  const p = summarize(s.calculator, s.inputs).primary;
                  const short = s.name.length > 16 ? `${s.name.slice(0, 15)}…` : s.name;
                  return { label: short, value: p?.raw ?? 0, caption: `${s.name}: ${p?.value}` };
                })}
                formatValue={(v) => {
                  const p = baselinePrimary;
                  if (p?.unit === "currency") {
                    return p.rawCurrency ? formatAmount(v, p.rawCurrency, { decimals: 0 }) : compactDisplayMoney(v);
                  }
                  if (p?.unit === "percent") return `${formatDisplayNumber(v, { decimals: 1 })}%`;
                  if (p?.unit === "months") return `${formatDisplayNumber(v, { decimals: 0 })} mo`;
                  return formatDisplayNumber(v, { decimals: 1 });
                }}
              />
            </div>
          )}
          {!sameCalculator && (
            <p className="mt-5 text-xs text-muted">
              These scenarios come from different calculators, so their headline numbers measure different things. The table compares each
              scenario&apos;s own result and context; pick scenarios from one calculator to chart them side by side.
            </p>
          )}
        </section>
      )}

      {/* Scenario cards */}
      {filtered.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon="filter"
          title={`No scenarios in ${category === "all" ? "this view" : CATEGORY_META[category as CalculatorCategory].label}`}
          description="Switch back to All to see every saved scenario."
          action={
            <Button variant="secondary" size="sm" onClick={() => setCategory("all")}>
              Show all scenarios
            </Button>
          }
        />
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => {
            const def = CALCULATOR_MAP[s.calculator];
            const view = computeView(s.calculator, s.inputs);
            const primary = view?.metrics[0];
            const line = view?.chart.line?.series[0]?.points ?? [];
            const sampled = line.length > 24 ? line.filter((_, i) => i % Math.ceil(line.length / 24) === 0) : line;
            const selected = compareSet.has(s.id);
            return (
              <li
                key={s.id}
                className={cn(
                  "flex flex-col rounded-lg border bg-card p-5 transition-colors",
                  selected ? "border-accent-line ring-1 ring-[var(--focus-ring)]" : "border-line",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
                      <Icon name={def?.icon ?? "calculator"} size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-2xs tracking-wide text-muted uppercase">{def?.shortName ?? s.calculator}</span>
                      <span className="block text-2xs text-faint">{relativeDate(s.updatedAt)}</span>
                    </span>
                  </div>
                  <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-2xs text-muted select-none">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleCompare(s.id)}
                      className="h-3.5 w-3.5 accent-[var(--accent)]"
                      aria-label={`Select ${s.name} to compare`}
                    />
                    Compare
                  </label>
                </div>

                <Link href={`/dashboard/scenario?id=${encodeURIComponent(s.id)}`} className="group mt-4 block">
                  <h2 className="text-base leading-snug font-semibold text-ink transition-colors group-hover:text-accent">{s.name}</h2>
                  {s.note && <p className="mt-1 text-xs text-muted">{s.note}</p>}
                </Link>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-2xs tracking-wide text-muted uppercase">{primary?.label ?? "Result"}</p>
                    <p className="tnum truncate text-2xl font-semibold tracking-tight text-ink">{primary?.value ?? "—"}</p>
                    {primary?.hint && <p className="truncate text-2xs text-muted">{primary.hint}</p>}
                  </div>
                  {sampled.length >= 2 && <Sparkline points={sampled} width={92} height={36} tone={1} className="shrink-0" />}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-line pt-3.5">
                  <Link href={`/dashboard/scenario?id=${encodeURIComponent(s.id)}`} className={buttonClasses({ variant: "secondary", size: "sm" })}>
                    Open
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => duplicate(s)} aria-label={`Duplicate ${s.name}`}>
                    <Icon name="copy" size={14} />
                    Duplicate
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(s)}
                    aria-label={`Delete ${s.name}`}
                    className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-sm text-faint transition-colors hover:bg-danger-soft hover:text-danger"
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-muted">
        <span className="flex items-center gap-2">
          <Icon name="lock" size={14} />
          Stored only in this browser (localStorage). Clearing site data removes the board.
        </span>
        <button type="button" onClick={() => setResetOpen(true)} className="text-muted underline-offset-4 hover:text-danger hover:underline">
          Reset board…
        </button>
      </div>

      {/* Delete confirmation */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete this scenario?"
        description={deleteTarget ? `“${deleteTarget.name}” will be removed from your board. This cannot be undone.` : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              <Icon name="trash" size={15} />
              Delete scenario
            </Button>
          </>
        }
      />

      {/* Reset confirmation */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset the board?"
        description="All saved scenarios will be deleted from this browser. This cannot be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const previous = list;
                clearScenarios();
                setCompareIds([]);
                setShowCompare(false);
                setResetOpen(false);
                toast({
                  title: "Board reset",
                  description: `${previous.length} scenario${previous.length === 1 ? "" : "s"} removed.`,
                  tone: "danger",
                  action: {
                    label: "Undo",
                    onClick: () => {
                      replaceScenarios(previous);
                      toast({ title: "Board restored", description: "Your scenarios are back.", tone: "positive" });
                    },
                  },
                });
              }}
            >
              Delete all scenarios
            </Button>
          </>
        }
      />
    </div>
  );
}

export { formatInputValue };
