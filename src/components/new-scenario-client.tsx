"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CALCULATORS,
  getCalculator,
  visibleFields,
  type CalculatorInputs,
} from "@/lib/calculators/registry";
import { SEED_SCENARIOS, newScenarioId, upsertScenario } from "@/lib/scenarios";
import { usePrefs } from "@/lib/use-prefs";
import { Icon } from "@/components/ui/icons";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FieldControl, LineItemsEditor } from "@/components/calculator-workbench";
import { useToast } from "@/components/ui/toast";
import { type InvoiceItem } from "@/lib/engine/calculators";

export function NewScenarioClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { prefs } = usePrefs();
  const [slug, setSlug] = React.useState<string>(CALCULATORS[0].slug);
  const def = getCalculator(slug)!;
  const [name, setName] = React.useState("");
  const [note, setNote] = React.useState("");
  const [inputs, setInputs] = React.useState<CalculatorInputs>(() => ({ ...CALCULATORS[0].defaults }));
  const [error, setError] = React.useState<string | null>(null);

  function chooseCalculator(nextSlug: string) {
    const next = getCalculator(nextSlug);
    if (!next) return;
    setSlug(nextSlug);
    setInputs({ ...next.defaults });
  }

  function startFromSample(id: string) {
    const seed = SEED_SCENARIOS.find((s) => s.id === id);
    if (!seed) return;
    setSlug(seed.calculator);
    setInputs({ ...seed.inputs });
    setName(`${seed.name} (my version)`);
    setNote(seed.note ?? "");
    setError(null);
  }

  const view = React.useMemo(() => {
    try {
      return def.compute({ ...def.defaults, ...inputs });
    } catch {
      return null;
    }
    // prefs is a dependency because compute() formats money in the active currency/locale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def, inputs, prefs.currency, prefs.locale]);

  const fields = visibleFields(def, inputs);
  const [primary, second] = view?.metrics ?? [];

  function save() {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Give the scenario a name (at least 2 characters).");
      return;
    }
    const now = new Date().toISOString();
    upsertScenario({
      id: newScenarioId(),
      name: trimmed,
      calculator: slug,
      inputs: { ...inputs },
      note: note.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    });
    toast({ title: "Scenario saved", description: `${trimmed} was added to your board.`, tone: "positive" });
    router.push("/dashboard");
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/dashboard" className="hover:text-accent">
          Dashboard
        </Link>
        <Icon name="chevronRight" size={13} className="text-faint" />
        <span className="text-ink-2">New scenario</span>
      </nav>

      <header className="mt-4 border-b border-line pb-6">
        <p className="eyebrow mb-2">New scenario</p>
        <h1 className="display-md text-ink">Build a scenario</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Choose a calculator, name the scenario, adjust the inputs and save it to your board. Everything updates live.
        </p>
      </header>

      {/* Start from a sample */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">Start from a sample:</span>
        {SEED_SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => startFromSample(s.id)}
            className="rounded-pill border border-line bg-card px-3 py-1 text-xs text-ink-2 transition-colors hover:border-accent-line hover:text-accent"
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        {/* Form */}
        <div className="rounded-lg border border-line bg-card p-5 lg:sticky lg:top-6 lg:self-start">
          <div className="space-y-4">
            <Field label="Scenario name" htmlFor="new-name" error={error ?? undefined}>
              <Input
                id="new-name"
                value={name}
                invalid={!!error}
                maxLength={64}
                placeholder="e.g. Offer — Senior designer"
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
              />
            </Field>
            <Field label="Calculator" htmlFor="new-calc">
              <Select
                id="new-calc"
                value={slug}
                onChange={(e) => chooseCalculator(e.target.value)}
                options={CALCULATORS.map((c) => ({ value: c.slug, label: c.name }))}
              />
            </Field>

            <div className="border-t border-line pt-4">
              <p className="eyebrow mb-3">Inputs</p>
              <div className="space-y-4">
                {fields.map((f) =>
                  f.type === "items" ? (
                    <LineItemsEditor
                      key={f.key}
                      items={Array.isArray(inputs[f.key]) ? (inputs[f.key] as InvoiceItem[]) : []}
                      onChange={(items) => setInputs((prev) => ({ ...prev, [f.key]: items }))}
                    />
                  ) : (
                    <FieldControl
                      key={f.key}
                      field={f}
                      value={inputs[f.key]}
                      onChange={(v) => setInputs((prev) => ({ ...prev, [f.key]: v }))}
                      inputs={inputs}
                    />
                  ),
                )}
                <Field label="Note" htmlFor="new-note" optional>
                  <Input id="new-note" value={note} maxLength={120} placeholder="Assumptions, context…" onChange={(e) => setNote(e.target.value)} />
                </Field>
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2 border-t border-line pt-4">
            <Button variant="primary" className="flex-1" onClick={save}>
              <Icon name="bookmark" size={15} />
              Save scenario
            </Button>
            <Link href="/dashboard" className={buttonClasses({ variant: "outline", size: "md" })}>
              Cancel
            </Link>
          </div>
        </div>

        {/* Live preview */}
        <div className="space-y-4">
          <div className="rounded-lg border border-line bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Live preview</p>
              <span className="flex items-center gap-1.5 text-2xs text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" /> Updates as you type
              </span>
            </div>
            {primary ? (
              <>
                <p className="mt-4 text-2xs tracking-wide text-muted uppercase">{primary.label}</p>
                <p className="tnum mt-1 text-4xl font-semibold tracking-tight text-ink" aria-live="polite">
                  {primary.value}
                </p>
                {primary.hint && <p className="mt-1.5 text-sm text-muted">{primary.hint}</p>}
              </>
            ) : (
              <p className="mt-4 text-sm text-muted">Enter values to see a result.</p>
            )}
          </div>

          {view && view.metrics.length > 1 && (
            <dl className="grid grid-cols-2 gap-4 rounded-lg border border-line bg-surface p-5 sm:grid-cols-3">
              {view.metrics.slice(1).map((m) => (
                <div key={m.label}>
                  <dt className="text-2xs tracking-wide text-muted uppercase">{m.label}</dt>
                  <dd className="tnum mt-0.5 text-base font-semibold text-ink">{m.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="rounded-lg border border-dashed border-line-strong p-5 text-sm text-muted">
            <p className="flex items-start gap-2.5">
              <Icon name="info" size={15} className="mt-0.5 shrink-0 text-accent" />
              Saved scenarios keep their inputs, so the result is recalculated live whenever you open them. Use{" "}
              <span className="font-medium text-ink">Open calculator</span> on a saved scenario to see its charts and schedule.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
