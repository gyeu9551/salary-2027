/*!
 * Finboard — Scenario store
 * src/lib/scenarios.ts
 *
 * Scenarios are saved in the browser's localStorage (no backend). This module is
 * the only place that touches storage, so swapping in an API later is one file.
 */

import type { CalculatorInputs } from "@/lib/calculators/registry";
import { formatDisplayDate } from "@/lib/prefs";

export interface Scenario {
  id: string;
  name: string;
  calculator: string;
  inputs: CalculatorInputs;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export const STORAGE_KEY = "finboard.scenarios.v1";
export const STORAGE_EVENT = "finboard:scenarios-changed";

/** The sample workspace story used across seeds, demo pages and screenshots. */
export const SAMPLE_WORKSPACE = {
  owner: "Nora Alvarez",
  role: "Independent product designer",
  business: "Alvarez Studio",
  currency: "USD",
};

const SEED_DATE = "2026-12-29T09:00:00.000Z";

export const SEED_SCENARIOS: Scenario[] = [
  {
    id: "seed-offer-2026",
    name: "Job offer — Senior product designer",
    calculator: "take-home-pay",
    inputs: {
      annualSalary: 115000,
      bonus: 10000,
      retirementPct: 6,
      taxRate: 22,
      socialRate: 7.65,
      payFrequency: "biweekly",
    },
    note: "Base + signing bonus, 6% 401(k), bi-weekly pay.",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "seed-studio-mortgage",
    name: "Studio mortgage — 30-year fixed",
    calculator: "loan-mortgage",
    inputs: { amount: 380000, annualRate: 6.5, years: 30, extraMonthly: 200 },
    note: "With a $200 monthly principal boost.",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "seed-studio-runway",
    name: "Studio runway — 6-month buffer",
    calculator: "savings-runway",
    inputs: { mode: "runway", cashOnHand: 24000, monthlyExpenses: 4200, monthlyIncome: 1500 },
    note: "Half-time client retainer + savings.",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "seed-retire-64",
    name: "Retire at 64 — base case",
    calculator: "retirement-projection",
    inputs: {
      currentAge: 32,
      retirementAge: 64,
      currentSavings: 24000,
      monthlyContribution: 700,
      annualReturn: 6.5,
      inflationRate: 2.5,
      annualIncome: 95000,
    },
    note: "6.5% return, 2.5% inflation, $700 a month.",
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
];

export function newScenarioId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `sc-${Date.now().toString(36)}-${rand}`;
}

function isScenario(value: unknown): value is Scenario {
  if (!value || typeof value !== "object") return false;
  const s = value as Record<string, unknown>;
  return typeof s.id === "string" && typeof s.name === "string" && typeof s.calculator === "string" && typeof s.inputs === "object";
}

export function readScenarios(): Scenario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isScenario);
  } catch {
    return [];
  }
}

function writeScenarios(list: Scenario[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
  } catch {
    // Storage full or disabled (private mode) — the UI still works for the session.
  }
}

export function upsertScenario(scenario: Scenario): Scenario[] {
  const list = readScenarios();
  const index = list.findIndex((s) => s.id === scenario.id);
  const next = [...list];
  if (index >= 0) next[index] = scenario;
  else next.unshift(scenario);
  writeScenarios(next);
  return next;
}

export function deleteScenario(id: string): Scenario[] {
  const next = readScenarios().filter((s) => s.id !== id);
  writeScenarios(next);
  return next;
}

/** Pure helper: insert a scenario at its previous index (used by Undo). */
export function insertScenarioAt(list: Scenario[], scenario: Scenario, index: number): Scenario[] {
  const without = list.filter((s) => s.id !== scenario.id);
  const at = Math.max(0, Math.min(Number.isFinite(index) ? index : without.length, without.length));
  return [...without.slice(0, at), scenario, ...without.slice(at)];
}

/** Restore a deleted scenario to its old position on the board (Undo). */
export function restoreScenario(scenario: Scenario, index: number): Scenario[] {
  const next = insertScenarioAt(readScenarios(), scenario, index);
  writeScenarios(next);
  return next;
}

/** Replace the whole board (used to undo a reset). */
export function replaceScenarios(list: Scenario[]): Scenario[] {
  const clean = list.filter(isScenario);
  writeScenarios(clean);
  return clean;
}

export function getScenario(id: string): Scenario | undefined {
  return readScenarios().find((s) => s.id === id);
}

export function loadSampleBoard(): Scenario[] {
  const existing = readScenarios();
  const existingIds = new Set(existing.map((s) => s.id));
  const additions = SEED_SCENARIOS.filter((s) => !existingIds.has(s.id));
  const next = [...additions, ...existing];
  writeScenarios(next);
  return next;
}

export function clearScenarios(): Scenario[] {
  writeScenarios([]);
  return [];
}

export function relativeDate(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const diff = Date.now() - then;
  const day = 86400000;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.round(diff / 60000)} min ago`;
  if (diff < day) return `${Math.round(diff / 3600000)} hr ago`;
  if (diff < 7 * day) return `${Math.round(diff / day)} d ago`;
  return formatDisplayDate(iso, { month: "short", day: "numeric", year: "numeric" });
}
