"use client";

import * as React from "react";
import Link from "next/link";
import { SAMPLE_WORKSPACE, STORAGE_EVENT, clearScenarios, readScenarios, replaceScenarios, type Scenario } from "@/lib/scenarios";
import {
  CURRENCY_MAP,
  DEFAULT_PREFS,
  LOCALES,
  prefsPreview,
} from "@/lib/prefs";
import { usePrefs } from "@/lib/use-prefs";
import { THEME_KEY } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

const WHOLESALE_CURRENCIES = ["USD", "EUR", "GBP", "JPY", "KRW", "CAD", "AUD", "CHF", "SGD", "INR", "CNY"];

export function SettingsClient() {
  const { toast } = useToast();
  const { prefs, updatePrefs, resetPreferences } = usePrefs();
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [count, setCount] = React.useState(0);
  const [resetOpen, setResetOpen] = React.useState(false);

  React.useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    const sync = () => setCount(readScenarios().length);
    sync();
    window.addEventListener(STORAGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORAGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function applyTheme(next: "light" | "dark") {
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
  }

  function applyCurrency(next: string) {
    updatePrefs({ currency: next });
    const def = CURRENCY_MAP[next];
    toast({ title: `Display currency: ${next}`, description: def ? `${def.label} — 1 USD = ${def.rate} ${next} (sample rate)` : next });
  }

  function applyLocale(next: string) {
    updatePrefs({ locale: next });
    toast({ title: `Locale: ${next}`, description: "Number, currency and date formatting updated across the app." });
  }

  const preview = prefsPreview(prefs);
  const currencyOptions = WHOLESALE_CURRENCIES.map((code) => {
    const c = CURRENCY_MAP[code];
    return { value: code, label: `${c.code} — ${c.label} (${c.symbol})` };
  });
  const isDefault = prefs.currency === DEFAULT_PREFS.currency && prefs.locale === DEFAULT_PREFS.locale;

  return (
    <div className="max-w-3xl space-y-10">
      {/* Appearance */}
      <section className="rounded-lg border border-line bg-card p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Appearance</h2>
        <p className="mt-1 text-sm text-muted">The theme is saved in this browser and applied before first paint.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              { value: "light", label: "Light", note: "Warm paper, ink text, ledger green accent.", icon: "sun" },
              { value: "dark", label: "Dark", note: "Near-black surfaces, mint accent, same tokens.", icon: "moon" },
            ] as const
          ).map((opt) => {
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => applyTheme(opt.value)}
                aria-pressed={active}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                  active ? "border-accent bg-accent-soft/50 ring-1 ring-[var(--focus-ring)]" : "border-line hover:border-line-strong",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
                    opt.value === "light" ? "bg-[#f6f4ef] text-[#101917] border border-line" : "bg-[#0b100f] text-[#5bc79b] border border-[#212d2a]",
                  )}
                >
                  <Icon name={opt.icon} size={17} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-sm font-medium text-ink">
                    {opt.label}
                    {active && <Icon name="check" size={14} className="text-accent" />}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">{opt.note}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Currency & locale */}
      <section className="rounded-lg border border-line bg-card p-5 sm:p-6" aria-labelledby="regional-heading">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 id="regional-heading" className="text-base font-semibold text-ink">
              Currency &amp; locale
            </h2>
            <p className="mt-1 text-sm text-muted">
              Changes the display currency and number/date formatting in every calculator, chart, scenario and export.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={resetPreferences} disabled={isDefault}>
            <Icon name="refresh" size={13} />
            Reset to USD · en-US
          </Button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field
            label="Display currency"
            htmlFor="pref-currency"
            hint={`Sample rate: 1 USD = ${CURRENCY_MAP[prefs.currency].rate} ${prefs.currency}`}
          >
            <Select
              id="pref-currency"
              value={prefs.currency}
              options={currencyOptions}
              onChange={(e) => applyCurrency(e.target.value)}
            />
          </Field>
          <Field label="Locale" htmlFor="pref-locale" hint="Separators, symbol placement and dates.">
            <Select
              id="pref-locale"
              value={prefs.locale}
              options={LOCALES}
              onChange={(e) => applyLocale(e.target.value)}
            />
          </Field>
        </div>

        <div className="mt-5 rounded-lg border border-line bg-surface p-4" aria-live="polite">
          <p className="eyebrow mb-3">Formatting preview</p>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <dt className="text-2xs tracking-wide text-muted uppercase">Money</dt>
              <dd className="tnum mt-0.5 text-base font-semibold text-ink">{preview.money}</dd>
            </div>
            <div>
              <dt className="text-2xs tracking-wide text-muted uppercase">Number</dt>
              <dd className="tnum mt-0.5 text-base font-semibold text-ink">{preview.number}</dd>
            </div>
            <div>
              <dt className="text-2xs tracking-wide text-muted uppercase">Date</dt>
              <dd className="mt-0.5 text-base font-semibold text-ink">{preview.date}</dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          Saved scenarios always keep their amounts in USD base units; the display currency is applied when they are shown
          (including the input fields, so values you type are converted back to the base). Rates are a fixed, editable
          sample table in <code className="rounded bg-surface px-1 py-0.5 font-mono text-2xs">src/lib/prefs.ts</code> —
          not a live feed. The Currency Converter calculator always works in its own From/To pair.
        </p>
      </section>

      {/* Workspace (sample) */}
      <section className="rounded-lg border border-line bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-ink">Workspace</h2>
            <p className="mt-1 text-sm text-muted">Sample profile that ships with the template.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-line px-2.5 py-0.5 text-2xs text-muted">
            <Icon name="lock" size={12} /> Read-only demo
          </span>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Display name" htmlFor="ws-name">
            <Input id="ws-name" value={SAMPLE_WORKSPACE.owner} readOnly />
          </Field>
          <Field label="Business" htmlFor="ws-business">
            <Input id="ws-business" value={SAMPLE_WORKSPACE.business} readOnly />
          </Field>
        </div>
        <p className="mt-4 text-xs text-muted">
          Finboard has no backend. Connect your auth and database to make these fields editable — the sample profile lives in{" "}
          <code className="rounded bg-surface px-1 py-0.5 font-mono text-2xs">src/lib/scenarios.ts</code>.
        </p>
      </section>

      {/* Data & storage */}
      <section className="rounded-lg border border-line bg-card p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Data &amp; storage</h2>
        <p className="mt-1 text-sm text-muted">
          Scenarios are saved in this browser under <code className="rounded bg-surface px-1 py-0.5 font-mono text-2xs">finboard.scenarios.v1</code>.
          Preferences use <code className="rounded bg-surface px-1 py-0.5 font-mono text-2xs">finboard.prefs.v1</code>; the demo session uses{" "}
          <code className="rounded bg-surface px-1 py-0.5 font-mono text-2xs">finboard.session.v1</code>. Nothing is sent anywhere.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="tnum rounded-md border border-line bg-surface px-3 py-1.5 text-sm text-ink">
            {count} saved scenario{count === 1 ? "" : "s"}
          </span>
          <Button variant="danger" size="sm" onClick={() => setResetOpen(true)} disabled={count === 0}>
            <Icon name="trash" size={14} />
            Reset board
          </Button>
          <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
            Open dashboard →
          </Link>
        </div>
      </section>

      {/* Rates and tables */}
      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Tax tables &amp; rates</h2>
        <p className="mt-1 text-sm text-muted">
          The income tax calculator uses 2025 US federal brackets and standard deduction. Currency conversion uses a sample rate
          table (units per 1 USD). Both live as plain data in{" "}
          <code className="rounded bg-card px-1 py-0.5 font-mono text-2xs">src/lib/prefs.ts</code> and{" "}
          <code className="rounded bg-card px-1 py-0.5 font-mono text-2xs">src/lib/engine/calculators.ts</code>.
        </p>
      </section>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset the board?"
        description="All saved scenarios will be deleted from this browser. You can undo right after."
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const previous: Scenario[] = readScenarios();
                clearScenarios();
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
