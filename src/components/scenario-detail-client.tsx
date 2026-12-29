"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCalculator, computeView, visibleFields } from "@/lib/calculators/registry";
import {
  STORAGE_EVENT,
  deleteScenario,
  newScenarioId,
  readScenarios,
  relativeDate,
  upsertScenario,
  type Scenario,
} from "@/lib/scenarios";
import { Icon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ResultPanel } from "@/components/calculator-workbench";
import { useToast } from "@/components/ui/toast";

function displayValue(type: string, value: unknown): string {
  if (Array.isArray(value)) return `${value.length} line items`;
  if (type === "money") return `$${Number(value || 0).toLocaleString("en-US")}`;
  if (type === "percent") return `${value}%`;
  if (type === "select") return String(value);
  return String(value ?? "—");
}

export function ScenarioDetailClient() {
  const router = useRouter();
  const { toast } = useToast();
  const [state, setState] = React.useState<"loading" | "missing" | "ready">("loading");
  const [scenario, setScenario] = React.useState<Scenario | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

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
  const view = computeView(scenario.calculator, scenario.inputs);
  const fields = def ? visibleFields(def, { ...def.defaults, ...scenario.inputs }) : [];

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
    deleteScenario(scenario.id);
    toast({ title: "Scenario deleted", description: `“${scenario.name}” was removed from your board.` });
    router.push("/dashboard");
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/dashboard" className="hover:text-accent">
          Dashboard
        </Link>
        <Icon name="chevronRight" size={13} className="text-faint" />
        <span className="truncate text-ink-2">{scenario.name}</span>
      </nav>

      <header className="mt-4 flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft text-accent">
              <Icon name={def?.icon ?? "calculator"} size={16} />
            </span>
            <Badge tone="accent">{def?.shortName ?? scenario.calculator}</Badge>
            <Badge tone="outline">Updated {relativeDate(scenario.updatedAt)}</Badge>
          </div>
          <h1 className="display-md text-ink">{scenario.name}</h1>
          {scenario.note && <p className="mt-2 text-sm text-muted">{scenario.note}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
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

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-lg border border-line bg-card p-5">
            <p className="eyebrow mb-4">Inputs used</p>
            <dl className="space-y-3">
              {fields.map((f) => (
                <div key={f.key} className="flex items-baseline justify-between gap-4 border-b border-line/70 pb-2.5 last:border-0 last:pb-0">
                  <dt className="text-xs text-muted">{f.label}</dt>
                  <dd className="tnum text-right text-sm font-medium text-ink">
                    {displayValue(f.type, scenario.inputs[f.key] ?? def?.defaults[f.key])}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              href={`/calculators/${scenario.calculator}`}
              className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              Adjust these inputs <Icon name="arrowRight" size={13} />
            </Link>
          </div>
        </aside>

        <div>{view ? <ResultPanel view={view} /> : <EmptyState title="This scenario could not be calculated" description="Its calculator may have changed." />}</div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this scenario?"
        description={`“${scenario.name}” will be removed from your board. This cannot be undone.`}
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
