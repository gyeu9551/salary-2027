"use client";

import * as React from "react";
import Link from "next/link";
import {
  getCalculator,
  visibleFields,
  type CalculatorInputs,
  type FieldDef,
  type CalcView,
} from "@/lib/calculators/registry";
import { newScenarioId, upsertScenario } from "@/lib/scenarios";
import { Icon } from "@/components/ui/icons";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { DataTable } from "@/components/ui/table";
import { DonutChart, LineChart, BarChart } from "@/components/ui/charts";
import { useToast } from "@/components/ui/toast";
import { type InvoiceItem } from "@/lib/engine/calculators";

export function FieldControl({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: CalculatorInputs[string] | undefined;
  onChange: (value: CalculatorInputs[string]) => void;
}) {
  const id = `field-${field.key}`;
  if (field.type === "select") {
    return (
      <Field label={field.label} hint={field.hint} htmlFor={id}>
        <Select id={id} value={String(value ?? "")} options={field.options ?? []} onChange={(e) => onChange(e.target.value)} />
      </Field>
    );
  }
  const prefix = field.type === "money" ? "$" : undefined;
  const suffix = field.type === "percent" ? "%" : undefined;
  return (
    <Field label={field.label} hint={field.hint} htmlFor={id}>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={field.min}
        max={field.max}
        step={field.step ?? "any"}
        prefix={prefix}
        suffix={suffix}
        value={value === undefined ? "" : String(value)}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
      />
    </Field>
  );
}

export function LineItemsEditor({
  items,
  onChange,
}: {
  items: InvoiceItem[];
  onChange: (items: InvoiceItem[]) => void;
}) {
  function update(index: number, patch: Partial<InvoiceItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-[1fr_64px_96px_28px] items-center gap-2 text-2xs tracking-wide text-muted uppercase">
        <span>Description</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Unit price</span>
        <span />
      </div>
      {items.map((item, i) => (
        <div key={i} className="grid grid-cols-[1fr_64px_96px_28px] items-center gap-2">
          <Input
            aria-label={`Line ${i + 1} description`}
            value={item.description}
            placeholder="e.g. Design sprint"
            onChange={(e) => update(i, { description: e.target.value })}
            className="h-9 text-xs"
          />
          <Input
            aria-label={`Line ${i + 1} quantity`}
            type="number"
            inputMode="decimal"
            min={0}
            value={String(item.quantity)}
            onChange={(e) => update(i, { quantity: Number(e.target.value) })}
            className="h-9 px-2 text-right text-xs tnum"
          />
          <Input
            aria-label={`Line ${i + 1} unit price`}
            type="number"
            inputMode="decimal"
            min={0}
            prefix="$"
            value={String(item.unitPrice)}
            onChange={(e) => update(i, { unitPrice: Number(e.target.value) })}
            className="h-9 text-xs tnum"
          />
          <button
            type="button"
            aria-label={`Remove line ${i + 1}`}
            onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="inline-flex h-8 w-7 items-center justify-center rounded-sm text-faint transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-30"
            disabled={items.length <= 1}
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, { description: "", quantity: 1, unitPrice: 0 }])}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
      >
        <Icon name="plus" size={14} /> Add line item
      </button>
    </div>
  );
}

export function ResultPanel({ view }: { view: CalcView }) {
  const [primary, ...rest] = view.metrics;
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-line bg-card p-5 sm:p-6">
        <p className="eyebrow">{primary.label}</p>
        <p className="tnum mt-1.5 text-4xl font-semibold tracking-tight text-ink sm:text-5xl" aria-live="polite">
          {primary.value}
        </p>
        {primary.hint && <p className="mt-2 text-sm text-muted">{primary.hint}</p>}
        {rest.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-3">
            {rest.map((m) => (
              <div key={m.label}>
                <dt className="text-2xs tracking-wide text-muted uppercase">{m.label}</dt>
                <dd className="tnum mt-0.5 text-lg font-semibold text-ink">{m.value}</dd>
                {m.hint && <dd className="mt-0.5 text-2xs text-muted">{m.hint}</dd>}
              </div>
            ))}
          </dl>
        )}
      </div>

      {(view.chart.donut || view.chart.line || view.chart.bars) && (
        <div className="grid gap-6 rounded-lg border border-line bg-card p-5 sm:p-6">
          {view.chart.bars && view.chart.bars.length > 0 && (
            <div>
              <p className="eyebrow mb-4">Tax by bracket</p>
              <BarChart bars={view.chart.bars} formatValue={(v) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`} />
            </div>
          )}
          {view.chart.donut && (
            <div>
              <p className="eyebrow mb-4">Breakdown</p>
              <DonutChart segments={view.chart.donut.segments} centerLabel={view.chart.donut.centerLabel} centerValue={view.chart.donut.centerValue} />
            </div>
          )}
          {view.chart.line && (
            <div>
              <p className="eyebrow mb-3">{view.chart.line.title}</p>
              <LineChart series={view.chart.line.series} xLabel={view.chart.line.xLabel} />
            </div>
          )}
        </div>
      )}

      {view.table && (
        <div>
          <p className="eyebrow mb-3">Details</p>
          <DataTable columns={view.table.columns} rows={view.table.rows} right={view.table.right} maxHeight={340} dense />
        </div>
      )}
      {view.footnote && <p className="text-xs leading-relaxed text-muted">{view.footnote}</p>}
    </div>
  );
}

export function CalculatorWorkbench({ slug }: { slug: string }) {
  const def = getCalculator(slug);
  const { toast } = useToast();
  const [inputs, setInputs] = React.useState<CalculatorInputs>(() => (def ? { ...def.defaults } : {}));
  const [saveOpen, setSaveOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const view = React.useMemo(() => {
    if (!def) return null;
    try {
      return def.compute({ ...def.defaults, ...inputs });
    } catch {
      return null;
    }
  }, [def, inputs]);

  if (!def || !view) return null;

  const calc = def;
  const fields = visibleFields(calc, inputs);
  const setField = (key: string, value: CalculatorInputs[string]) => setInputs((prev) => ({ ...prev, [key]: value }));

  function openSave() {
    const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
    setName(`${calc.shortName} — ${today}`);
    setNote("");
    setError(null);
    setSaveOpen(true);
  }

  function saveScenario() {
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
    setSaveOpen(false);
    toast({ title: "Saved to your board", description: `${trimmed} is now on your scenario board.`, tone: "positive" });
  }

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        {/* Inputs */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-line bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="eyebrow">Inputs</p>
              <button
                type="button"
                onClick={() => {
                  setInputs({ ...def.defaults });
                  toast({ title: "Reset to sample values" });
                }}
                className="inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent"
              >
                <Icon name="refresh" size={13} /> Reset
              </button>
            </div>
            <div className="space-y-4">
              {fields.map((f) =>
                f.type === "items" ? (
                  <LineItemsEditor
                    key={f.key}
                    items={Array.isArray(inputs[f.key]) ? (inputs[f.key] as InvoiceItem[]) : []}
                    onChange={(items) => setField(f.key, items)}
                  />
                ) : (
                  <FieldControl key={f.key} field={f} value={inputs[f.key]} onChange={(v) => setField(f.key, v)} />
                ),
              )}
            </div>
            <div className="mt-5 flex gap-2 border-t border-line pt-4">
              <Button variant="primary" className="flex-1" onClick={openSave}>
                <Icon name="bookmark" size={15} />
                Save to board
              </Button>
              <Link href="/dashboard" className={buttonClasses({ variant: "outline", size: "md" })} aria-label="Open dashboard">
                <Icon name="grid" size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* Results */}
        <ResultPanel view={view} />
      </div>

      <Modal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Save this scenario"
        description="It stays in this browser on your scenario board — no account needed."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSaveOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={saveScenario}>
              <Icon name="bookmark" size={15} />
              Save scenario
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Scenario name" htmlFor="scenario-name" error={error ?? undefined}>
            <Input
              id="scenario-name"
              autoFocus
              value={name}
              invalid={!!error}
              maxLength={64}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Offer — Senior designer"
            />
          </Field>
          <Field label="Note" htmlFor="scenario-note" optional hint="Shown on the board and in comparisons.">
            <Input id="scenario-note" value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder="Assumptions, context…" />
          </Field>
        </div>
      </Modal>
    </>
  );
}
