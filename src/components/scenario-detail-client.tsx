"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getCalculator,
  computeView,
  visibleFields,
  type CalculatorInputs,
} from "@/lib/calculators/registry";
import {
  STORAGE_EVENT,
  deleteScenario,
  newScenarioId,
  readScenarios,
  relativeDate,
  restoreScenario,
  upsertScenario,
  type Scenario,
} from "@/lib/scenarios";
import { usePrefs } from "@/lib/use-prefs";
import { Icon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { FieldControl, LineItemsEditor, ResultPanel } from "@/components/calculator-workbench";
import { useToast } from "@/components/ui/toast";
import { type InvoiceItem } from "@/lib/engine/calculators";

export function ScenarioDetailClient() {
  const router = useRouter();
  const { toast } = useToast();
  // Re-render money strings when the display currency or locale changes.
  usePrefs();
  const [state, setState] = React.useState<"loading" | "missing" | "ready">("loading");
  const [scenario, setScenario] = React.useState<Scenario | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [lastSaved, setLastSaved] = React.useState<string | null>(null);

  React.useEffect(() => {
    const sync = () => {
      const id = new URLSearchParams(window.location.search).get("id");
      const found = id ? readScenarios().find((s) => s.id === id) : undefined;
      if (found) {
        setScenario(found);
        setState("ready");
      } else {
        setScenario(null);
        setState("missing");
      }
    };
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_EVENT, sync);
  }, []);

  if (state === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading scenario">
        <Skeleton className="h-3 w-40" />
        <div className="mt-4 space-y-3">
          <Skeleton className="h-9 w-2/3 max-w-md" />
          <SkeletonText lines={2} className="max-w-lg" />
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
          <div className="surface-card p-5">
            <SkeletonText lines={5} />
          </div>
          <div className="surface-card p-6">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-12 w-48" />
            <SkeletonText lines={3} className="mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (state === "missing" || !scenario) {
    return (
      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
          <Link href="/dashboard" className="hover:text-accent">
            Dashboard
          </Link>
          <Icon name="chevronRight" size={13} className="text-faint" />
          <span className="text-ink-2">Scenario</span>
        </nav>
        <div className="mt-4 border-b border-line pb-6">
          <p className="eyebrow mb-2">Scenario</p>
          <h1 className="display-md text-ink">Scenario detail</h1>
        </div>
        <EmptyState
          className="mt-10"
          icon="search"
          title="Scenario not found"
          description="This scenario is not on your board. It may have been deleted, or it was saved in a different browser."
          action={
            <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "md" })}>
              Back to your board
            </Link>
          }
        />
      </div>
    );
  }

  const def = getCalculator(scenario.calculator);
  const mergedInputs: CalculatorInputs = def ? { ...def.defaults, ...scenario.inputs } : { ...scenario.inputs };
  const view = computeView(scenario.calculator, mergedInputs);
  const fields = def ? visibleFields(def, mergedInputs) : [];

  /** Every edit recomputes live, writes to localStorage and updates the timestamp. */
  function patchScenario(patch: Partial<Scenario>) {
    if (!scenario) return;
    const next: Scenario = { ...scenario, ...patch, updatedAt: new Date().toISOString() };
    setScenario(next);
    upsertScenario(next);
    setLastSaved(next.updatedAt);
  }

  function setInput(key: string, value: CalculatorInputs[string]) {
    if (!scenario) return;
    patchScenario({ inputs: { ...scenario.inputs, [key]: value } });
  }

  function resetInputs() {
    if (!def) return;
    patchScenario({ inputs: { ...def.defaults } });
    toast({ title: "Inputs reset", description: "Back to the calculator's sample values." });
  }

  function duplicate() {
    if (!scenario) return;
    const now = new Date().toISOString();
    const copy = { ...scenario, id: newScenarioId(), name: `${scenario.name} (copy)`, createdAt: now, updatedAt: now };
    upsertScenario(copy);
    toast({ title: "Scenario duplicated", description: copy.name, tone: "positive" });
    router.push(`/dashboard/scenario?id=${encodeURIComponent(copy.id)}`);
  }

  function confirmDelete() {
    if (!scenario) return;
    const removed = scenario;
    const index = readScenarios().findIndex((s) => s.id === removed.id);
    deleteScenario(removed.id);
    setDeleteOpen(false);
    router.push("/dashboard");
    toast({
      title: "Scenario deleted",
      description: `“${removed.name}” was removed from your board.`,
      tone: "danger",
      action: {
        label: "Undo",
        onClick: () => {
          restoreScenario(removed, index);
          router.push(`/dashboard/scenario?id=${encodeURIComponent(removed.id)}`);
          toast({ title: "Scenario restored", description: `“${removed.name}” is back on your board.`, tone: "positive" });
        },
      },
    });
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="no-print flex items-center gap-2 text-xs text-muted">
        <Link href="/dashboard" className="hover:text-accent">
          Dashboard
        </Link>
        <Icon name="chevronRight" size={13} className="text-faint" />
        <span className="truncate text-ink-2">{scenario.name || "Untitled scenario"}</span>
      </nav>

      <header className="mt-4 flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft text-accent">
              <Icon name={def?.icon ?? "calculator"} size={16} />
            </span>
            <Badge tone="accent">{def?.shortName ?? scenario.calculator}</Badge>
            <Badge tone="outline">Updated {relativeDate(lastSaved ?? scenario.updatedAt)}</Badge>
            <span className="inline-flex items-center gap-1 text-2xs text-muted" aria-live="polite">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Auto-saved
            </span>
          </div>
          <h1 className="display-md text-ink">{scenario.name || "Untitled scenario"}</h1>
          {scenario.note && <p className="mt-2 text-sm text-muted">{scenario.note}</p>}
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <Link href={`/calculators/${scenario.calculator}`} className={buttonClasses({ variant: "primary", size: "sm" })}>
            <Icon name="calculator" size={15} />
            Open calculator
          </Link>
          <Button variant="secondary" size="sm" onClick={duplicate}>
            <Icon name="copy" size={14} />
            Duplicate
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(true)}>
            <Icon name="trash" size={14} />
            Delete
          </Button>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <aside className="no-print lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-lg border border-line bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="eyebrow">Edit scenario</p>
              {def && (
                <button
                  type="button"
                  onClick={resetInputs}
                  className="inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent"
                >
                  <Icon name="refresh" size={13} /> Reset
                </button>
              )}
            </div>

            <div className="space-y-4">
              <Field label="Scenario name" htmlFor="detail-name">
                <Input
                  id="detail-name"
                  value={scenario.name}
                  maxLength={64}
                  placeholder="Untitled scenario"
                  onChange={(e) => patchScenario({ name: e.target.value })}
                />
              </Field>
              <Field label="Note" htmlFor="detail-note" optional>
                <Input
                  id="detail-note"
                  value={scenario.note ?? ""}
                  maxLength={120}
                  placeholder="Assumptions, context…"
                  onChange={(e) => patchScenario({ note: e.target.value })}
                />
              </Field>
            </div>

            {def && (
              <div className="mt-5 space-y-4 border-t border-line pt-4">
                <p className="eyebrow">Inputs</p>
                {fields.map((f) =>
                  f.type === "items" ? (
                    <LineItemsEditor
                      key={f.key}
                      items={Array.isArray(mergedInputs[f.key]) ? (mergedInputs[f.key] as InvoiceItem[]) : []}
                      onChange={(items) => setInput(f.key, items)}
                    />
                  ) : (
                    <FieldControl
                      key={f.key}
                      field={f}
                      value={mergedInputs[f.key]}
                      onChange={(v) => setInput(f.key, v)}
                      inputs={mergedInputs}
                    />
                  ),
                )}
                <p className="flex items-start gap-2 text-2xs leading-relaxed text-muted">
                  <Icon name="info" size={13} className="mt-0.5 shrink-0 text-accent" />
                  Changes recalculate the result immediately and are saved to this browser.
                </p>
              </div>
            )}

            <Link
              href={`/calculators/${scenario.calculator}`}
              className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              Open in full calculator <Icon name="arrowRight" size={13} />
            </Link>
          </div>
        </aside>

        <div>
          {view ? (
            <ResultPanel
              view={view}
              title={scenario.name || "Untitled scenario"}
              subtitle={scenario.note}
              exportName={scenario.name || "finboard-scenario"}
            />
          ) : (
            <EmptyState title="This scenario could not be calculated" description="Its calculator may have changed." />
          )}
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this scenario?"
        description={`“${scenario.name}” will be removed from your board. You can undo this right after.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              <Icon name="trash" size={15} />
              Delete scenario
            </Button>
          </>
        }
      />
    </div>
  );
}
