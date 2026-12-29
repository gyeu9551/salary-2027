import { describe, it, expect, afterEach } from "vitest";
import {
  CURRENCIES,
  DEFAULT_PREFS,
  LOCALES,
  compactDisplayMoney,
  convertFromUsd,
  convertToUsd,
  currencySymbol,
  formatAmount,
  formatDisplayDate,
  formatDisplayMoney,
  formatDisplayNumber,
  formatDisplayPercent,
  getPrefs,
  normalizePrefs,
  prefsPreview,
  resetPrefs,
  roundDisplayAmount,
  setPrefs,
  toDisplayInput,
} from "@/lib/prefs";
import { computeDelta, DIRECTION_ARROW, formatDeltaPercent, signedNumber } from "@/lib/delta";
import { CSV_BOM, csvDownloadBody, csvFilename, escapeCsvCell, toCsv } from "@/lib/csv";
import { filterPosts, postCategories, postTags } from "@/lib/blog-filter";
import { BLOG_POSTS } from "@/content/site";
import { DEMO_PROFILE, initials, normalizeSession } from "@/lib/auth";
import { insertScenarioAt, type Scenario } from "@/lib/scenarios";
import { computeView, summarize } from "@/lib/calculators/registry";

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

afterEach(() => {
  resetPrefs();
});

describe("display preferences (currency + locale)", () => {
  it("ships 11 currencies and multiple locales, defaulting to USD / en-US", () => {
    expect(CURRENCIES.length).toBe(11);
    expect(CURRENCIES.find((c) => c.code === "KRW")?.zeroDecimal).toBe(true);
    expect(LOCALES.length).toBeGreaterThanOrEqual(8);
    expect(getPrefs()).toEqual(DEFAULT_PREFS);
  });

  it("normalises invalid input back to safe defaults", () => {
    expect(normalizePrefs({ currency: "XXX", locale: "zz-ZZ" })).toEqual(DEFAULT_PREFS);
    expect(normalizePrefs({ currency: "KRW", locale: "ko-KR" })).toEqual({ currency: "KRW", locale: "ko-KR" });
    expect(normalizePrefs(null)).toEqual(DEFAULT_PREFS);
  });

  it("converts USD base ↔ display currency with the sample rate table", () => {
    expect(convertFromUsd(100, "EUR")).toBeCloseTo(92, 5);
    expect(convertFromUsd(100, "USD")).toBe(100);
    expect(convertToUsd(1380, "KRW")).toBe(1);
    expect(convertToUsd(92, "EUR")).toBe(100);
    expect(roundDisplayAmount(1234.56, "KRW")).toBe(1235);
    expect(roundDisplayAmount(1234.56, "USD")).toBe(1234.56);
    expect(toDisplayInput(92000, "KRW")).toBe(126960000);
  });

  it("formats money in the active currency and locale", () => {
    setPrefs({ currency: "EUR", locale: "en-US" });
    expect(plain(formatDisplayMoney(100000, { decimals: 0 }))).toBe("€92,000");

    setPrefs({ currency: "KRW", locale: "en-US" });
    expect(plain(formatDisplayMoney(92000, { decimals: 0 }))).toBe("₩126,960,000");
    // zero-decimal currencies ignore requested decimals
    expect(plain(formatDisplayMoney(92000, { decimals: 2 }))).toBe("₩126,960,000");

    setPrefs({ currency: "EUR", locale: "de-DE" });
    const de = plain(formatDisplayMoney(100000, { decimals: 0 }));
    expect(de).toContain("92.000");
    expect(de).toContain("€");

    setPrefs({ currency: "USD", locale: "en-US" });
    expect(plain(formatDisplayMoney(92000, { decimals: 0 }))).toBe("$92,000");
    expect(currencySymbol()).toBe("$");
  });

  it("formats a literal amount without converting it (currency converter results)", () => {
    setPrefs({ currency: "KRW", locale: "en-US" });
    expect(plain(formatAmount(1357.8, "EUR", { decimals: 2 }))).toBe("€1,357.80");
    expect(plain(formatAmount(12345, "KRW", { decimals: 2 }))).toBe("₩12,345");
  });

  it("formats numbers, percents, compact money and dates in the active locale", () => {
    setPrefs({ locale: "de-DE", currency: "EUR" });
    expect(plain(formatDisplayNumber(1234.5, { decimals: 1 }))).toBe("1.234,5");
    expect(plain(formatDisplayPercent(12.5, { decimals: 1 }))).toBe("12,5%");
    expect(plain(compactDisplayMoney(2000000))).toMatch(/1,8\s?Mio/);

    setPrefs({ locale: "en-US", currency: "USD" });
    expect(plain(formatDisplayNumber(1234.5, { decimals: 1 }))).toBe("1,234.5");
    expect(plain(compactDisplayMoney(1000000))).toBe("$1M");
    expect(formatDisplayDate("2026-12-29T12:00:00.000Z", { month: "short", day: "numeric", year: "numeric" })).toContain("2026");
  });

  it("preview keeps the prefs object overridable", () => {
    const p = prefsPreview({ currency: "GBP", locale: "en-GB" });
    expect(p.money).toContain("£");
    expect(p.date.length).toBeGreaterThan(4);
  });
});

describe("calculator registry follows display prefs", () => {
  it("formats take-home pay and hints in the active currency", () => {
    setPrefs({ currency: "USD", locale: "en-US" });
    const usd = computeView("take-home-pay", { annualSalary: 100000, bonus: 0, retirementPct: 0, taxRate: 20, socialRate: 0 });
    expect(usd?.metrics[0].value).toBe("$80,000");

    setPrefs({ currency: "KRW", locale: "ko-KR" });
    const krw = computeView("take-home-pay", { annualSalary: 100000, bonus: 0, retirementPct: 0, taxRate: 20, socialRate: 0 });
    expect(plain(krw!.metrics[0].value)).toContain("110,400,000");
    expect(plain(krw!.metrics[0].value)).toContain("₩");
    // Raw values stay in USD base for charts and comparisons
    expect(krw?.metrics[0].raw).toBe(80000);
  });

  it("keeps currency converter amounts in their own pair currencies", () => {
    setPrefs({ currency: "KRW", locale: "en-US" });
    const view = computeView("currency-converter", { amount: 1000, from: "USD", to: "EUR", feePct: 0 });
    expect(plain(view!.metrics[0].value)).toBe("€920.00");
    expect(view!.metrics[0].rawCurrency).toBe("EUR");
    expect(view!.chart.donut?.currency).toBe("EUR");
    expect(plain(view!.metrics[1].value)).toContain("1 USD = 0.9200 EUR");
  });

  it("summarize uses the active currency", () => {
    setPrefs({ currency: "GBP", locale: "en-GB" });
    const { primary } = summarize("loan-mortgage", { amount: 100000, annualRate: 5, years: 20, extraMonthly: 0 });
    expect(plain(primary!.value)).toContain("£");
  });
});

describe("scenario deltas", () => {
  it("computes direction, difference and percent change", () => {
    expect(computeDelta(120, 100)).toEqual({ diff: 20, pct: 20, direction: "up" });
    expect(computeDelta(80, 100)).toEqual({ diff: -20, pct: -20, direction: "down" });
    expect(computeDelta(100, 100)).toEqual({ diff: 0, pct: null, direction: "flat" });
    expect(computeDelta(50, 0)).toEqual({ diff: 50, pct: null, direction: "up" });
    expect(DIRECTION_ARROW.up).toBe("▲");
  });

  it("formats signed numbers and percent labels", () => {
    expect(signedNumber(1500, (n) => n.toLocaleString("en-US"))).toBe("+1,500");
    expect(signedNumber(-1500, (n) => n.toLocaleString("en-US"))).toBe("−1,500");
    expect(signedNumber(0, (n) => String(n))).toBe("0");
    expect(formatDeltaPercent(12.34, (n) => n.toFixed(1))).toBe("+12.3");
    expect(formatDeltaPercent(-3.2, (n) => n.toFixed(1))).toBe("−3.2");
    expect(formatDeltaPercent(null, (n) => n.toFixed(1))).toBe("n/a");
    expect(formatDeltaPercent(0, (n) => n.toFixed(1))).toBe("0%");
  });
});

describe("CSV export", () => {
  it("quotes cells with commas, quotes and newlines", () => {
    expect(escapeCsvCell("plain")).toBe("plain");
    expect(escapeCsvCell("a,b")).toBe('"a,b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell("line1\nline2")).toBe('"line1\nline2"');
    expect(escapeCsvCell(null)).toBe("");
  });

  it("serialises a header + rows with CRLF and a BOM for downloads", () => {
    const csv = toCsv(["Year", "Payment"], [["2027", "$1,896.20"], ["2028", "$1,896.20"]]);
    expect(csv).toBe('Year,Payment\r\n2027,"$1,896.20"\r\n2028,"$1,896.20"');
    expect(csvDownloadBody(["A"], [["1"]]).startsWith(CSV_BOM)).toBe(true);
    expect(csvDownloadBody(["A"], [["1"]])).toBe("\uFEFFA\r\n1");
  });

  it("slugifies the filename", () => {
    expect(csvFilename("Studio mortgage — 30-year fixed")).toBe("studio-mortgage-30-year-fixed.csv");
    expect(csvFilename("  ₩₩  ")).toBe("finboard-export.csv");
    expect(csvFilename("Épargne & runway")).toBe("epargne-runway.csv");
  });

  it("exports the loan amortization schedule from the registry view", () => {
    const view = computeView("loan-mortgage", { amount: 300000, annualRate: 6.5, years: 30, extraMonthly: 0 });
    expect(view?.table?.columns[0]).toBe("Year");
    expect(view?.table?.rows.length).toBe(30);
    const csv = toCsv(view!.table!.columns, view!.table!.rows);
    expect(csv.split("\r\n")[0]).toContain("Balance");
  });
});

describe("Journal filter", () => {
  it("has 4 posts with tags, four categories", () => {
    expect(BLOG_POSTS.length).toBe(4);
    expect(BLOG_POSTS.every((p) => p.tags.length > 0)).toBe(true);
    expect(postCategories(BLOG_POSTS)[0]).toEqual({ value: "all", label: "All", count: 4 });
  });

  it("filters by search query across title, excerpt and tags", () => {
    expect(filterPosts(BLOG_POSTS, { query: "runway" }).map((p) => p.slug)).toEqual(["emergency-fund-runway"]);
    expect(filterPosts(BLOG_POSTS, { query: "amortization" }).map((p) => p.slug)).toEqual(["extra-loan-payments"]);
    expect(filterPosts(BLOG_POSTS, { query: "zzzz" })).toEqual([]);
    expect(filterPosts(BLOG_POSTS, { query: "" }).length).toBe(4);
  });

  it("filters by category and tag (case-insensitive) and combines them", () => {
    expect(filterPosts(BLOG_POSTS, { category: "Tax" }).map((p) => p.slug)).toEqual(["freelance-tax-quarters"]);
    expect(filterPosts(BLOG_POSTS, { tag: "freelance" }).length).toBe(2);
    expect(filterPosts(BLOG_POSTS, { tag: "freelance", category: "Planning" }).map((p) => p.slug)).toEqual(["emergency-fund-runway"]);
    expect(filterPosts(BLOG_POSTS, { tag: "mortgage", query: "extra" }).map((p) => p.slug)).toEqual(["extra-loan-payments"]);
  });

  it("lists unique tags with counts", () => {
    const tags = postTags(BLOG_POSTS);
    expect(tags.find((t) => t.value === "freelance")?.count).toBe(2);
    expect(tags.filter((t) => t.value === "freelance").length).toBe(1);
  });
});

describe("demo session helpers", () => {
  it("normalises stored sessions and rejects junk", () => {
    expect(normalizeSession({ name: "Nora Alvarez", email: "nora@alvarez.studio", source: "demo" })).toEqual(DEMO_PROFILE);
    expect(normalizeSession({ name: "", email: "x@y.z" })).toBeNull();
    expect(normalizeSession(null)).toBeNull();
    expect(normalizeSession({ name: "Sam", email: "sam@example.com", source: "weird" })).toEqual({
      name: "Sam",
      email: "sam@example.com",
      source: "form",
    });
  });

  it("builds initials", () => {
    expect(initials("Nora Alvarez")).toBe("NA");
    expect(initials("Sam")).toBe("SA");
    expect(initials("  ")).toBe("?");
  });
});

describe("scenario undo ordering", () => {
  const make = (id: string): Scenario => ({
    id,
    name: id,
    calculator: "loan-mortgage",
    inputs: { amount: 1, annualRate: 1, years: 1, extraMonthly: 0 },
    createdAt: "2026-12-29T00:00:00.000Z",
    updatedAt: "2026-12-29T00:00:00.000Z",
  });

  it("inserts a restored scenario back at its previous index", () => {
    const list = [make("a"), make("c"), make("d")];
    expect(insertScenarioAt(list, make("b"), 1).map((s) => s.id)).toEqual(["a", "b", "c", "d"]);
    expect(insertScenarioAt(list, make("z"), 99).map((s) => s.id)).toEqual(["a", "c", "d", "z"]);
    expect(insertScenarioAt(list, make("z"), -5).map((s) => s.id)).toEqual(["z", "a", "c", "d"]);
    // Never duplicates an existing id
    expect(insertScenarioAt(list, make("c"), 0).map((s) => s.id)).toEqual(["c", "a", "d"]);
  });
});
