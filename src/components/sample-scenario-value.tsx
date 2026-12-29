"use client";

import { summarize, type CalculatorInputs } from "@/lib/calculators/registry";
import { usePrefs } from "@/lib/use-prefs";

/** Sample-scenario headline that follows the active display currency + locale. */
export function SampleScenarioValue({ calculator, inputs }: { calculator: string; inputs: CalculatorInputs }) {
  usePrefs();
  const { primary } = summarize(calculator, inputs);
  return (
    <>
      <span className="tnum mt-1 block text-2xl font-semibold text-ink">{primary?.value ?? "—"}</span>
      <span className="block text-xs text-muted">{primary?.label}</span>
    </>
  );
}
