/*!
 * Finboard — Calculator registry
 * src/lib/calculators/registry.ts
 *
 * Single source of truth for the 10 calculators: metadata for the hub, form field
 * definitions, defaults, the compute() adapter that turns an engine result into a
 * view model (metrics, charts, tables) and editorial copy for each detail page.
 *
 * Adding a calculator = add one entry here + one engine function + tests.
 */

import {
  calcSalary,
  calcFreelance,
  calcLoan,
  calcSavings,
  calcRunway,
  calcIncomeTax,
  calcVat,
  calcRetirement,
  calcInvoice,
  calcCurrency,
  calcCompound,
  formatMoney,
  formatPercent,
  formatNumber,
  type InvoiceItem,
} from "@/lib/engine/calculators";

/* ------------------------------------------------------------------ */
/*  Shared types                                                        */
/* ------------------------------------------------------------------ */

export type CalculatorCategory = "income" | "borrowing" | "saving" | "business";

export type FieldType = "money" | "number" | "percent" | "select" | "items";

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  options?: FieldOption[];
  /** Only render when another field equals this value. */
  when?: { key: string; equals: string };
}

export type InputValue = number | string | InvoiceItem[];
export type CalculatorInputs = Record<string, InputValue>;

export interface Metric {
  label: string;
  value: string;
  hint?: string;
  /** Raw numeric value for sorting/comparison; primary metric is metrics[0]. */
  raw?: number;
  /** Unit used when rendering comparison deltas. */
  unit?: "currency" | "percent" | "number" | "months";
}

export interface DonutSegment {
  label: string;
  value: number;
  tone: 1 | 2 | 3 | 4 | 5;
}

export interface LinePoint {
  x: number; // months (or years)
  y: number;
}

export interface LineSeries {
  name: string;
  tone: 1 | 2 | 3 | 4 | 5;
  points: LinePoint[];
}

export interface ChartView {
  donut?: { segments: DonutSegment[]; centerLabel?: string; centerValue?: string };
  line?: { series: LineSeries[]; xLabel: (x: number) => string; title: string };
  bars?: { label: string; value: number; caption?: string }[];
}

export interface TableView {
  columns: string[];
  rows: string[][];
  /** Column indexes rendered right-aligned (numeric). */
  right?: number[];
}

export interface CalcView {
  metrics: Metric[];
  chart: ChartView;
  table?: TableView;
  footnote?: string;
}

export interface CalculatorDef {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  category: CalculatorCategory;
  icon: string;
  fields: FieldDef[];
  defaults: CalculatorInputs;
  compute: (inputs: CalculatorInputs) => CalcView;
  /** Editorial content for the detail page. */
  formula: string;
  assumptions: string[];
  faq: { q: string; a: string }[];
  related: string[];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

const num = (v: InputValue | undefined, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const str = (v: InputValue | undefined, fallback = ""): string => (typeof v === "string" ? v : fallback);

const money = (v: number) => formatMoney(v, { currency: "USD", locale: "en-US", decimals: 0 });
const money2 = (v: number) => formatMoney(v, { currency: "USD", locale: "en-US", decimals: 2 });
const pct1 = (v: number) => formatPercent(v, { decimals: 1 });

export const CATEGORY_META: Record<CalculatorCategory, { label: string; description: string }> = {
  income: { label: "Income", description: "Paychecks, take-home pay and income tax." },
  borrowing: { label: "Borrowing", description: "Loans, mortgages and payoff schedules." },
  saving: { label: "Saving & planning", description: "Growth, runway, retirement and compounding." },
  business: { label: "Business", description: "Freelance tax, invoices and sales tax." },
};

export const CURRENCIES: { code: string; label: string; symbol: string; rate: number }[] = [
  { code: "USD", label: "US Dollar", symbol: "$", rate: 1 },
  { code: "EUR", label: "Euro", symbol: "€", rate: 0.92 },
  { code: "GBP", label: "British Pound", symbol: "£", rate: 0.79 },
  { code: "JPY", label: "Japanese Yen", symbol: "¥", rate: 156.0 },
  { code: "KRW", label: "Korean Won", symbol: "₩", rate: 1380 },
  { code: "CAD", label: "Canadian Dollar", symbol: "C$", rate: 1.38 },
  { code: "AUD", label: "Australian Dollar", symbol: "A$", rate: 1.53 },
  { code: "CHF", label: "Swiss Franc", symbol: "Fr", rate: 0.89 },
  { code: "SGD", label: "Singapore Dollar", symbol: "S$", rate: 1.34 },
  { code: "INR", label: "Indian Rupee", symbol: "₹", rate: 84.5 },
  { code: "CNY", label: "Chinese Yuan", symbol: "¥", rate: 7.25 },
];

/** Sample rates — units of currency per 1 USD. Swap for your own feed. */
export const CURRENCY_SAMPLE_RATES: Record<string, number> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c.rate]),
);

const currencyOptions = CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} — ${c.label}` }));

/* ------------------------------------------------------------------ */
/*  1. Take-Home Pay                                                    */
/* ------------------------------------------------------------------ */

const takeHomePay: CalculatorDef = {
  slug: "take-home-pay",
  name: "Take-Home Pay Calculator",
  shortName: "Take-home pay",
  tagline: "See what actually lands in your account each payday.",
  description:
    "Enter your gross salary, bonus and deduction rates to see net annual, monthly and per-paycheck pay — split into tax, retirement and social contributions.",
  category: "income",
  icon: "wallet",
  fields: [
    { key: "annualSalary", label: "Gross annual salary", type: "money", min: 0, step: 500 },
    { key: "bonus", label: "Annual bonus", type: "money", min: 0, step: 500 },
    { key: "retirementPct", label: "Retirement contribution", type: "percent", min: 0, max: 100, step: 0.5, hint: "Pre-tax share of gross" },
    { key: "taxRate", label: "Effective income tax rate", type: "percent", min: 0, max: 100, step: 0.5 },
    { key: "socialRate", label: "Social / payroll contributions", type: "percent", min: 0, max: 100, step: 0.05 },
    {
      key: "payFrequency",
      label: "Pay frequency",
      type: "select",
      options: [
        { value: "annual", label: "Annual" },
        { value: "monthly", label: "Monthly" },
        { value: "semimonthly", label: "Semi-monthly (24)" },
        { value: "biweekly", label: "Bi-weekly (26)" },
        { value: "weekly", label: "Weekly (52)" },
      ],
    },
  ],
  defaults: {
    annualSalary: 92000,
    bonus: 8000,
    retirementPct: 6,
    taxRate: 22,
    socialRate: 7.65,
    payFrequency: "biweekly",
  },
  compute: (i) => {
    const r = calcSalary({
      annualSalary: num(i.annualSalary),
      bonus: num(i.bonus),
      retirementPct: num(i.retirementPct),
      taxRate: num(i.taxRate),
      socialRate: num(i.socialRate),
      payFrequency: str(i.payFrequency, "monthly") as never,
    });
    const freqLabel = str(i.payFrequency, "monthly");
    return {
      metrics: [
        { label: "Net annual pay", value: money(r.netAnnual), raw: r.netAnnual, unit: "currency", hint: `${pct1(r.takeHomePct)} of gross` },
        { label: "Net monthly", value: money(r.netMonthly), raw: r.netMonthly, unit: "currency" },
        { label: "Per paycheck", value: money(r.netPerPaycheck), raw: r.netPerPaycheck, unit: "currency", hint: `${r.periodsPerYear} pay periods · ${freqLabel}` },
        { label: "Total deductions", value: money(r.totalDeductions), raw: r.totalDeductions, unit: "currency" },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Take-home", value: r.netAnnual, tone: 1 },
            { label: "Income tax", value: r.incomeTax, tone: 3 },
            { label: "Retirement", value: r.retirement, tone: 2 },
            { label: "Social contributions", value: r.social, tone: 4 },
          ],
          centerLabel: "Take-home",
          centerValue: pct1(r.takeHomePct),
        },
      },
      table: {
        columns: ["Line", "Annual", "Monthly"],
        right: [1, 2],
        rows: [
          ["Gross pay", money(r.grossAnnual), money(r.grossAnnual / 12)],
          ["Retirement contribution", `− ${money(r.retirement)}`, `− ${money(r.retirement / 12)}`],
          ["Income tax", `− ${money(r.incomeTax)}`, `− ${money(r.incomeTax / 12)}`],
          ["Social contributions", `− ${money(r.social)}`, `− ${money(r.social / 12)}`],
          ["Net pay", money(r.netAnnual), money(r.netMonthly)],
        ],
      },
    };
  },
  formula: "Net = Gross + Bonus − Retirement − Income tax on (Gross − Retirement) − Social contributions",
  assumptions: [
    "Tax and social rates are effective rates you supply — no country table is bundled, so it works in any currency.",
    "Retirement contributions are taken pre-tax; bonus is taxed at the same rate as salary.",
  ],
  faq: [
    {
      q: "Should I enter my marginal or effective tax rate?",
      a: "Effective rate — total tax divided by taxable income. If you want bracket-by-bracket math, run the Income Tax Brackets calculator and paste the effective rate here.",
    },
    {
      q: "Why does my paycheck differ between bi-weekly and semi-monthly?",
      a: "Bi-weekly pay gives 26 checks a year, semi-monthly gives 24. The annual total is the same; each bi-weekly check is slightly smaller.",
    },
    {
      q: "Does the calculator include my employer match?",
      a: "No — it only models what leaves your gross pay. Add the match to your retirement balance in the Retirement Projection calculator.",
    },
  ],
  related: ["income-tax-brackets", "freelance-tax", "compound-interest"],
};

/* ------------------------------------------------------------------ */
/*  2. Freelance Tax Set-Aside                                          */
/* ------------------------------------------------------------------ */

const freelanceTax: CalculatorDef = {
  slug: "freelance-tax",
  name: "Freelance Tax Set-Aside Calculator",
  shortName: "Freelance tax",
  tagline: "The share of every invoice that isn't really yours.",
  description:
    "Work out how much of your freelance income to set aside for tax and a safety buffer — monthly, quarterly and per $1,000 earned.",
  category: "business",
  icon: "briefcase",
  fields: [
    { key: "monthlyIncome", label: "Monthly revenue", type: "money", min: 0, step: 100 },
    { key: "expensePct", label: "Variable business expenses", type: "percent", min: 0, max: 100, step: 1 },
    { key: "fixedExpenses", label: "Fixed monthly expenses", type: "money", min: 0, step: 50 },
    { key: "taxRate", label: "Tax rate on net income", type: "percent", min: 0, max: 100, step: 1 },
    { key: "bufferRate", label: "Safety buffer", type: "percent", min: 0, max: 100, step: 1, hint: "Slow months, late payments" },
  ],
  defaults: { monthlyIncome: 8500, expensePct: 15, fixedExpenses: 400, taxRate: 27, bufferRate: 10 },
  compute: (i) => {
    const r = calcFreelance({
      monthlyIncome: num(i.monthlyIncome),
      expensePct: num(i.expensePct),
      fixedExpenses: num(i.fixedExpenses),
      taxRate: num(i.taxRate),
      bufferRate: num(i.bufferRate),
    });
    return {
      metrics: [
        { label: "Monthly take-home", value: money(r.takeHome), raw: r.takeHome, unit: "currency", hint: `${pct1(100 - r.effectiveSetAsidePct - r.breakdown.expenses)} of revenue` },
        { label: "Set aside each month", value: money(r.setAside), raw: r.setAside, unit: "currency", hint: `${money(r.setAsidePer1000)} per $1,000` },
        { label: "Quarterly tax reserve", value: money(r.quarterlyTaxReserve), raw: r.quarterlyTaxReserve, unit: "currency" },
        { label: "Annual take-home", value: money(r.annualTakeHome), raw: r.annualTakeHome, unit: "currency" },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Take-home", value: r.takeHome, tone: 1 },
            { label: "Tax", value: r.tax, tone: 3 },
            { label: "Buffer", value: r.buffer, tone: 2 },
            { label: "Expenses", value: r.expenses, tone: 4 },
          ],
          centerLabel: "Set aside",
          centerValue: pct1(r.effectiveSetAsidePct),
        },
      },
      table: {
        columns: ["Line", "Monthly", "Annual"],
        right: [1, 2],
        rows: [
          ["Revenue", money(r.monthlyIncome), money(r.annualIncome)],
          ["Business expenses", `− ${money(r.expenses)}`, `− ${money(r.expenses * 12)}`],
          ["Net business income", money(r.netIncome), money(r.netIncome * 12)],
          ["Tax", `− ${money(r.tax)}`, `− ${money(r.tax * 12)}`],
          ["Safety buffer", `− ${money(r.buffer)}`, `− ${money(r.buffer * 12)}`],
          ["Take-home", money(r.takeHome), money(r.annualTakeHome)],
        ],
      },
    };
  },
  formula: "Set-aside = (Revenue − Expenses) × (Tax rate + Buffer rate)",
  assumptions: [
    "Expenses are capped at your revenue so the model never goes negative.",
    "The quarterly reserve is three months of tax — useful for estimated-tax deadlines.",
  ],
  faq: [
    {
      q: "How much should a freelancer set aside for tax?",
      a: "Commonly 25–30% of net business income, plus a 5–10% buffer for slow months. Enter your own jurisdiction's rate — the calculator is rate-agnostic.",
    },
    {
      q: "What counts as a business expense?",
      a: "Tools, software, contract labour, home-office share and anything else you deduct. Put steady costs under fixed expenses and percentage-based costs (payment fees, materials) under variable.",
    },
    {
      q: "How do I use the quarterly tax reserve?",
      a: "Each quarter, move that amount to a separate savings account on the day you invoice. It is three months of estimated tax, not the full set-aside.",
    },
  ],
  related: ["income-tax-brackets", "invoice-quote", "vat-sales-tax"],
};

/* ------------------------------------------------------------------ */
/*  3. Loan & Mortgage                                                  */
/* ------------------------------------------------------------------ */

const loanMortgage: CalculatorDef = {
  slug: "loan-mortgage",
  name: "Loan & Mortgage Calculator",
  shortName: "Loan & mortgage",
  tagline: "Monthly payment, total interest and exactly when you're debt-free.",
  description:
    "Fixed-rate amortization with an optional extra monthly payment. See the yearly schedule, total interest and how many months early you could finish.",
  category: "borrowing",
  icon: "home",
  fields: [
    { key: "amount", label: "Loan amount", type: "money", min: 0, step: 1000 },
    { key: "annualRate", label: "Annual interest rate", type: "percent", min: 0, max: 100, step: 0.05 },
    { key: "years", label: "Term", type: "number", min: 0, max: 60, step: 1, hint: "Years" },
    { key: "extraMonthly", label: "Extra monthly payment", type: "money", min: 0, step: 25 },
  ],
  defaults: { amount: 380000, annualRate: 6.5, years: 30, extraMonthly: 200 },
  compute: (i) => {
    const r = calcLoan({
      amount: num(i.amount),
      annualRate: num(i.annualRate),
      years: num(i.years),
      extraMonthly: num(i.extraMonthly),
    });
    const payoffLabel =
      r.payoffMonths > 0 ? `${r.payoffYears} yr ${r.payoffRemainderMonths} mo` : "—";
    return {
      metrics: [
        { label: "Monthly payment", value: money2(r.monthlyPayment), raw: r.monthlyPayment, unit: "currency", hint: r.extraMonthly > 0 ? `${money2(r.monthlyOutOfPocket)} with extra` : undefined },
        { label: "Total interest", value: money(r.totalInterest), raw: r.totalInterest, unit: "currency", hint: `${pct1(r.interestPct)} of everything you pay` },
        { label: "Payoff time", value: payoffLabel, raw: r.payoffMonths, unit: "months", hint: r.monthsSaved > 0 ? `${r.monthsSaved} months sooner` : `${r.termMonths} months` },
        { label: "Interest saved by extra", value: money(r.interestSaved), raw: r.interestSaved, unit: "currency" },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Principal", value: r.principal, tone: 1 },
            { label: "Interest", value: r.totalInterest, tone: 3 },
          ],
          centerLabel: "Total paid",
          centerValue: money(r.totalPaid),
        },
        line: {
          title: "Remaining balance",
          xLabel: (m) => (m === 0 ? "Now" : `${Math.round(m / 12)}y`),
          series: [{ name: "Balance", tone: 1, points: r.series.map((p) => ({ x: p.month, y: p.balance })) }],
        },
      },
      table: {
        columns: ["Year", "Payment", "Principal", "Interest", "Balance"],
        right: [0, 1, 2, 3, 4],
        rows: r.schedule.map((row) => [
          String(row.year),
          money(row.payment),
          money(row.principal),
          money(row.interest),
          money(row.balance),
        ]),
      },
    };
  },
  formula: "M = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), simulated month by month with any extra payment applied to principal",
  assumptions: [
    "Fixed rate for the whole term; no fees, insurance or escrow are included.",
    "Extra payments are applied to principal every month and shorten the term — the required payment stays the same.",
  ],
  faq: [
    {
      q: "How much does an extra $200 a month save?",
      a: "On a $300,000 30-year loan at 6.5%, an extra $200 a month pays it off 83 months early and saves more than $100,000 in interest. Change the extra payment field to test your own numbers.",
    },
    {
      q: "Does this work for car loans and personal loans?",
      a: "Yes — any fixed-rate, fully amortizing loan. Enter the term in years (a 5-year car loan is 5).",
    },
    {
      q: "Why is so much of my early payment interest?",
      a: "Interest is charged on the remaining balance. Early on the balance is high, so more of each payment is interest; as the balance falls, the principal share grows.",
    },
  ],
  related: ["savings-runway", "compound-interest", "take-home-pay"],
};

/* ------------------------------------------------------------------ */
/*  4. Savings Growth & Cash Runway                                     */
/* ------------------------------------------------------------------ */

const savingsRunway: CalculatorDef = {
  slug: "savings-runway",
  name: "Savings & Runway Calculator",
  shortName: "Savings & runway",
  tagline: "How your savings grow — and how long they last.",
  description:
    "Two planning views in one: project savings growth with monthly contributions, or calculate how many months of cash you have left at your current burn.",
  category: "saving",
  icon: "piggy",
  fields: [
    {
      key: "mode",
      label: "Mode",
      type: "select",
      options: [
        { value: "growth", label: "Savings growth" },
        { value: "runway", label: "Cash runway" },
      ],
    },
    { key: "startingBalance", label: "Starting balance", type: "money", min: 0, step: 500, when: { key: "mode", equals: "growth" } },
    { key: "monthlyContribution", label: "Monthly contribution", type: "money", min: 0, step: 50, when: { key: "mode", equals: "growth" } },
    { key: "annualReturn", label: "Annual return", type: "percent", min: -50, max: 100, step: 0.25, when: { key: "mode", equals: "growth" } },
    { key: "years", label: "Time horizon", type: "number", min: 0, max: 60, step: 1, hint: "Years", when: { key: "mode", equals: "growth" } },
    { key: "cashOnHand", label: "Cash on hand", type: "money", min: 0, step: 500, when: { key: "mode", equals: "runway" } },
    { key: "monthlyExpenses", label: "Monthly expenses", type: "money", min: 0, step: 100, when: { key: "mode", equals: "runway" } },
    { key: "monthlyIncome", label: "Monthly income", type: "money", min: 0, step: 100, when: { key: "mode", equals: "runway" } },
  ],
  defaults: {
    mode: "growth",
    startingBalance: 15000,
    monthlyContribution: 800,
    annualReturn: 7,
    years: 15,
    cashOnHand: 24000,
    monthlyExpenses: 4200,
    monthlyIncome: 1500,
  },
  compute: (i) => {
    if (str(i.mode, "growth") === "runway") {
      const r = calcRunway({
        cashOnHand: num(i.cashOnHand),
        monthlyExpenses: num(i.monthlyExpenses),
        monthlyIncome: num(i.monthlyIncome),
        now: new Date(2026, 11, 29),
      });
      const runwayValue = r.sustainable ? "Sustainable" : `${formatNumber(r.months, { decimals: 1 })} mo`;
      const runwayHint = r.sustainable
        ? `Surplus of ${money(r.monthlySurplus)} a month`
        : r.runwayDate
          ? `Cash runs out around ${r.runwayDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
          : "No cash on hand";
      return {
        metrics: [
          { label: "Runway", value: runwayValue, raw: r.sustainable ? 999 : r.months, unit: "months", hint: runwayHint },
          { label: "Monthly burn", value: money(r.monthlyBurn), raw: r.monthlyBurn, unit: "currency" },
          { label: "Monthly surplus", value: money(r.monthlySurplus), raw: r.monthlySurplus, unit: "currency" },
          { label: "Cash on hand", value: money(r.cashOnHand), raw: r.cashOnHand, unit: "currency" },
        ],
        chart: {
          donut: {
            segments: [
              { label: "Expenses covered by income", value: Math.min(r.monthlyIncome, r.monthlyExpenses), tone: 1 },
              { label: "Burn per month", value: r.monthlyBurn, tone: 3 },
              { label: "Income above expenses", value: r.monthlySurplus, tone: 2 },
            ],
            centerLabel: r.sustainable ? "Surplus" : "Burn",
            centerValue: money(r.sustainable ? r.monthlySurplus : r.monthlyBurn),
          },
          line: {
            title: "Cash balance",
            xLabel: (m) => (m === 0 ? "Now" : `M${m}`),
            series: [{ name: "Cash", tone: 3, points: r.series.map((p) => ({ x: p.month, y: p.balance })) }],
          },
        },
      };
    }

    const r = calcSavings({
      startingBalance: num(i.startingBalance),
      monthlyContribution: num(i.monthlyContribution),
      annualReturn: num(i.annualReturn),
      years: num(i.years),
    });
    const contributions = r.totalContributed;
    return {
      metrics: [
        { label: "Future value", value: money(r.finalValue), raw: r.finalValue, unit: "currency", hint: `After ${r.years} years` },
        { label: "Interest earned", value: money(r.interestEarned), raw: r.interestEarned, unit: "currency", hint: `${pct1(r.growthPct)} growth on what you put in` },
        { label: "Total invested", value: money(r.totalInvested), raw: r.totalInvested, unit: "currency" },
        { label: "Monthly contribution", value: money(r.monthlyContribution), raw: r.monthlyContribution, unit: "currency" },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Starting balance", value: r.startingBalance, tone: 2 },
            { label: "Contributions", value: contributions, tone: 1 },
            { label: "Interest earned", value: Math.max(0, r.interestEarned), tone: 3 },
          ],
          centerLabel: "Future value",
          centerValue: money(r.finalValue),
        },
        line: {
          title: "Balance over time",
          xLabel: (m) => (m === 0 ? "Now" : `${Math.round(m / 12)}y`),
          series: [
            { name: "Balance", tone: 1, points: r.series.map((p) => ({ x: p.month, y: p.balance })) },
            {
              name: "Contributions",
              tone: 2,
              points: r.series.map((p) => ({ x: p.month, y: r.startingBalance + r.monthlyContribution * p.month })),
            },
          ],
        },
      },
    };
  },
  formula: "Growth: FV = P(1+r)ⁿ + PMT × ((1+r)ⁿ − 1) ÷ r · Runway: cash ÷ (expenses − income)",
  assumptions: [
    "Contributions are made at the end of each month and returns compound monthly.",
    "When income covers expenses the runway is unlimited and the chart shows 12 months of surplus.",
  ],
  faq: [
    {
      q: "How many months of runway should a freelancer keep?",
      a: "Most guides suggest 3–6 months of expenses, and 6–12 months if your income is seasonal or concentrated in a few clients.",
    },
    {
      q: "What return should I assume for savings?",
      a: "High-yield savings might earn 4–5%, a balanced portfolio 5–7% long term. Use a conservative number for short horizons and test a lower return too.",
    },
    {
      q: "Why does my runway date fall mid-month?",
      a: "Runway is fractional months: $24,000 cash at a $2,700 monthly burn gives 8.9 months, which lands partway through the month.",
    },
  ],
  related: ["retirement-projection", "compound-interest", "loan-mortgage"],
};

/* ------------------------------------------------------------------ */
/*  5. Income Tax Brackets                                              */
/* ------------------------------------------------------------------ */

const incomeTaxBrackets: CalculatorDef = {
  slug: "income-tax-brackets",
  name: "Income Tax Brackets Calculator",
  shortName: "Income tax brackets",
  tagline: "Watch your income climb through each bracket, one slice at a time.",
  description:
    "Progressive income tax, bracket by bracket. Uses the 2025 US federal tables (single, married filing jointly, head of household) and accepts any custom table.",
  category: "income",
  icon: "percent",
  fields: [
    { key: "annualIncome", label: "Annual income", type: "money", min: 0, step: 1000 },
    {
      key: "filingStatus",
      label: "Filing status",
      type: "select",
      options: [
        { value: "single", label: "Single" },
        { value: "married_joint", label: "Married filing jointly" },
        { value: "head_of_household", label: "Head of household" },
      ],
    },
    { key: "preTaxDeductions", label: "Pre-tax deductions", type: "money", min: 0, step: 500, hint: "401(k), HSA, FSA" },
    { key: "itemizedDeductions", label: "Itemized deductions", type: "money", min: 0, step: 500, hint: "Used only if larger than the standard deduction" },
  ],
  defaults: { annualIncome: 115000, filingStatus: "single", preTaxDeductions: 6000, itemizedDeductions: 0 },
  compute: (i) => {
    const r = calcIncomeTax({
      annualIncome: num(i.annualIncome),
      filingStatus: str(i.filingStatus, "single") as never,
      preTaxDeductions: num(i.preTaxDeductions),
      itemizedDeductions: num(i.itemizedDeductions),
    });
    return {
      metrics: [
        { label: "Federal income tax", value: money(r.totalTax), raw: r.totalTax, unit: "currency", hint: `${pct1(r.effectiveRate)} effective rate` },
        { label: "After-tax income", value: money(r.afterTaxIncome), raw: r.afterTaxIncome, unit: "currency" },
        { label: "Marginal bracket", value: `${r.marginalRate}%`, raw: r.marginalRate, unit: "percent", hint: "Rate on your last dollar" },
        { label: "Monthly withholding", value: money(r.monthlyWithholding), raw: r.monthlyWithholding, unit: "currency" },
      ],
      chart: {
        bars: r.brackets
          .filter((b) => b.taxedAmount > 0)
          .map((b) => ({ label: `${b.rate}%`, value: b.tax, caption: `${money(b.taxedAmount)} taxed` })),
        donut: {
          segments: [
            { label: "After-tax income", value: r.afterTaxIncome, tone: 1 },
            { label: "Federal income tax", value: r.totalTax, tone: 3 },
            { label: "Pre-tax deductions", value: r.preTaxDeductions, tone: 2 },
          ],
          centerLabel: "Effective rate",
          centerValue: pct1(r.effectiveRate),
        },
      },
      table: {
        columns: ["Bracket", "Income in bracket", "Tax", "Running total"],
        right: [1, 2, 3],
        rows: r.brackets
          .filter((b) => b.taxedAmount > 0)
          .map((b) => [
            `${b.rate}%`,
            `${money(b.from)} – ${Number.isFinite(b.to) ? money(b.to) : "up"}`,
            money(b.tax),
            money(b.cumulativeTax),
          ]),
      },
      footnote: `Taxable income ${money(r.taxableIncome)} = ${money(r.annualIncome)} − ${money(r.preTaxDeductions)} pre-tax − ${money(r.deductionUsed)} deduction. Tax year 2025 US federal tables.`,
    };
  },
  formula: "Tax = Σ (income falling in each bracket × that bracket's rate)",
  assumptions: [
    "2025 US federal brackets (IRS Rev. Proc. 2024-40) and standard deduction ($15,750 single / $31,500 joint / $23,625 head of household).",
    "Federal income tax only — state tax, FICA and credits are not included.",
    "Rates are fixed here as data; pass your own bracket table to the engine for another country or year.",
  ],
  faq: [
    {
      q: "Does a raise into a higher bracket tax all my income more?",
      a: "No. Only the income above each threshold is taxed at the higher rate. The bracket table shows exactly how much of your income sits in each slice.",
    },
    {
      q: "Standard deduction or itemized — which should I use?",
      a: "The calculator automatically uses whichever is larger. Enter itemized deductions (mortgage interest, charitable giving, state taxes) to compare.",
    },
    {
      q: "Why is the marginal rate higher than the effective rate?",
      a: "The marginal rate applies only to your last dollar of income. The effective rate is total tax divided by total income, so it is always lower.",
    },
  ],
  related: ["take-home-pay", "freelance-tax", "retirement-projection"],
};

/* ------------------------------------------------------------------ */
/*  6. VAT / Sales Tax                                                  */
/* ------------------------------------------------------------------ */

const vatSalesTax: CalculatorDef = {
  slug: "vat-sales-tax",
  name: "VAT & Sales Tax Calculator",
  shortName: "VAT & sales tax",
  tagline: "Add tax to a net price — or pull it back out of a gross one.",
  description:
    "Add VAT or sales tax to a net amount, or extract the tax from a tax-inclusive price. Works for any rate and any country.",
  category: "business",
  icon: "receipt",
  fields: [
    { key: "amount", label: "Amount", type: "money", min: 0, step: 10 },
    { key: "rate", label: "Tax rate", type: "percent", min: 0, max: 100, step: 0.5 },
    {
      key: "mode",
      label: "Price you have",
      type: "select",
      options: [
        { value: "add", label: "Net — add tax" },
        { value: "remove", label: "Gross — remove tax" },
      ],
    },
  ],
  defaults: { amount: 1250, rate: 20, mode: "add" },
  compute: (i) => {
    const r = calcVat({ amount: num(i.amount), rate: num(i.rate), mode: str(i.mode, "add") as never });
    return {
      metrics: [
        { label: "Gross total", value: money2(r.gross), raw: r.gross, unit: "currency" },
        { label: "Tax amount", value: money2(r.tax), raw: r.tax, unit: "currency", hint: `${pct1(r.taxShareOfGross)} of the gross` },
        { label: "Net price", value: money2(r.net), raw: r.net, unit: "currency" },
        { label: "Tax rate", value: `${formatNumber(r.rate, { decimals: 1 })}%`, raw: r.rate, unit: "percent" },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Net price", value: r.net, tone: 1 },
            { label: "Tax", value: r.tax, tone: 3 },
          ],
          centerLabel: "Gross",
          centerValue: money(r.gross),
        },
      },
      table: {
        columns: ["Line", "Amount"],
        right: [1],
        rows: [
          ["Net price", money2(r.net)],
          [`VAT / sales tax (${formatNumber(r.rate, { decimals: 1 })}%)`, money2(r.tax)],
          ["Gross total", money2(r.gross)],
        ],
      },
    };
  },
  formula: "Add: gross = net × (1 + rate) · Remove: net = gross ÷ (1 + rate)",
  assumptions: ["Single tax rate per calculation; compound or split rates (e.g. city + state) should be added together first."],
  faq: [
    {
      q: "What is the difference between VAT and sales tax?",
      a: "Both are consumption taxes on the final sale. VAT is collected at each stage of the supply chain with credits; US sales tax is charged once at the point of sale. The math on a single invoice is the same.",
    },
    {
      q: "How do I remove 20% VAT from a gross price?",
      a: "Divide by 1.20 — not multiply by 0.80. On $1,200 gross, the net is $1,000 and the VAT is $200.",
    },
    {
      q: "Why is the tax percentage of gross lower than the rate?",
      a: "A 20% rate added to a net price is 16.7% of the gross total, because the tax is charged on the smaller net amount.",
    },
  ],
  related: ["invoice-quote", "freelance-tax", "currency-converter"],
};

/* ------------------------------------------------------------------ */
/*  7. Retirement Projection                                            */
/* ------------------------------------------------------------------ */

const retirementProjection: CalculatorDef = {
  slug: "retirement-projection",
  name: "Retirement Projection Calculator",
  shortName: "Retirement projection",
  tagline: "What your savings could become by the day you stop working.",
  description:
    "Project your nest egg to retirement age with monthly contributions and compounding, then see its value in today's money and the monthly income a 4% withdrawal would support.",
  category: "saving",
  icon: "compass",
  fields: [
    { key: "currentAge", label: "Current age", type: "number", min: 18, max: 90, step: 1 },
    { key: "retirementAge", label: "Retirement age", type: "number", min: 30, max: 100, step: 1 },
    { key: "currentSavings", label: "Current savings", type: "money", min: 0, step: 1000 },
    { key: "monthlyContribution", label: "Monthly contribution", type: "money", min: 0, step: 50 },
    { key: "annualReturn", label: "Annual return before retirement", type: "percent", min: -50, max: 100, step: 0.25 },
    { key: "inflationRate", label: "Inflation", type: "percent", min: -10, max: 30, step: 0.5 },
    { key: "annualIncome", label: "Current annual income", type: "money", min: 0, step: 1000, hint: "For the replacement-rate line" },
  ],
  defaults: {
    currentAge: 32,
    retirementAge: 65,
    currentSavings: 24000,
    monthlyContribution: 700,
    annualReturn: 6.5,
    inflationRate: 2.5,
    annualIncome: 95000,
  },
  compute: (i) => {
    const r = calcRetirement({
      currentAge: num(i.currentAge),
      retirementAge: num(i.retirementAge),
      currentSavings: num(i.currentSavings),
      monthlyContribution: num(i.monthlyContribution),
      annualReturn: num(i.annualReturn),
      inflationRate: num(i.inflationRate),
      annualIncome: num(i.annualIncome),
    });
    return {
      metrics: [
        { label: `Nest egg at ${r.retirementAge}`, value: money(r.projectedNestEgg), raw: r.projectedNestEgg, unit: "currency", hint: `${r.yearsToRetirement} years of growth` },
        { label: "In today's money", value: money(r.inflationAdjustedValue), raw: r.inflationAdjustedValue, unit: "currency", hint: `At ${pct1(r.inflationRate)} inflation` },
        { label: "Monthly income (4% rule)", value: money(r.monthlyWithdrawal), raw: r.monthlyWithdrawal, unit: "currency", hint: r.replacementRatePct > 0 ? `${pct1(r.replacementRatePct)} of current income` : undefined },
        { label: "Investment growth", value: money(r.investmentGrowth), raw: r.investmentGrowth, unit: "currency", hint: `${money(r.totalContributions)} put in` },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Contributions", value: r.totalContributions, tone: 2 },
            { label: "Investment growth", value: Math.max(0, r.investmentGrowth), tone: 1 },
          ],
          centerLabel: "Nest egg",
          centerValue: money(r.projectedNestEgg),
        },
        line: {
          title: "Projected balance",
          xLabel: (m) => `${Math.round(m / 12)}y`,
          series: [
            { name: "Projected", tone: 1, points: r.series.map((p) => ({ x: p.year * 12, y: p.balance })) },
            { name: "Today's money", tone: 2, points: r.series.map((p) => ({ x: p.year * 12, y: p.realBalance })) },
          ],
        },
      },
    };
  },
  formula: "FV = P(1+r)ⁿ + PMT × ((1+r)ⁿ − 1) ÷ r, then 4% annual withdrawal ÷ 12",
  assumptions: [
    "Contributions stay constant in nominal terms; returns compound monthly.",
    "The 4% rule is a planning rule of thumb, not a guarantee — sequence of returns and fees are not modelled.",
    "The 'today's money' line discounts the balance by your inflation rate.",
  ],
  faq: [
    {
      q: "What is the 4% rule?",
      a: "A common retirement planning heuristic: withdraw 4% of your portfolio in the first year and adjust for inflation after. On a $900,000 nest egg that is $36,000 a year, or $3,000 a month.",
    },
    {
      q: "Should I use a 6% or 7% return assumption?",
      a: "Long-run global equity returns have been around 6–7% after inflation is stripped out by some estimates; many planners use 5–6% nominal to be conservative. Test several values — the projection is sensitive to this number.",
    },
    {
      q: "Why does the 'today's money' figure look so much smaller?",
      a: "Inflation erodes purchasing power over 30+ years. At 2.5%, $1 in 33 years buys what about $0.44 buys today.",
    },
  ],
  related: ["compound-interest", "savings-runway", "income-tax-brackets"],
};

/* ------------------------------------------------------------------ */
/*  8. Invoice & Quote                                                  */
/* ------------------------------------------------------------------ */

const defaultItems: InvoiceItem[] = [
  { description: "Brand identity design", quantity: 1, unitPrice: 3200 },
  { description: "Design system workshop (half day)", quantity: 2, unitPrice: 850 },
];

const invoiceQuote: CalculatorDef = {
  slug: "invoice-quote",
  name: "Invoice & Quote Calculator",
  shortName: "Invoice & quote",
  tagline: "Line items, discount, tax and the deposit — totalled in seconds.",
  description:
    "Build an invoice or quote from line items with an optional discount, tax and deposit. See exactly what is due now and what is due on delivery.",
  category: "business",
  icon: "file",
  fields: [
    { key: "items", label: "Line items", type: "items" },
    { key: "discountPct", label: "Discount", type: "percent", min: 0, max: 100, step: 1 },
    { key: "taxRate", label: "Tax / VAT rate", type: "percent", min: 0, max: 100, step: 0.5 },
    { key: "depositPct", label: "Deposit requested", type: "percent", min: 0, max: 100, step: 5 },
  ],
  defaults: { items: defaultItems, discountPct: 0, taxRate: 8, depositPct: 50 },
  compute: (i) => {
    const items = Array.isArray(i.items) ? (i.items as InvoiceItem[]) : [];
    const r = calcInvoice({
      items,
      discountPct: num(i.discountPct),
      taxRate: num(i.taxRate),
      depositPct: num(i.depositPct),
    });
    return {
      metrics: [
        { label: "Invoice total", value: money2(r.total), raw: r.total, unit: "currency", hint: `${r.itemCount} line items` },
        { label: "Deposit due now", value: money2(r.depositDue), raw: r.depositDue, unit: "currency", hint: `${formatNumber(r.depositPct, { decimals: 0 })}% deposit` },
        { label: "Balance on delivery", value: money2(r.balanceDue), raw: r.balanceDue, unit: "currency" },
        { label: "Tax", value: money2(r.tax), raw: r.tax, unit: "currency", hint: `${formatNumber(r.taxRate, { decimals: 1 })}%` },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Net of discount", value: r.discountedSubtotal, tone: 1 },
            { label: "Tax", value: r.tax, tone: 3 },
          ],
          centerLabel: "Total",
          centerValue: money(r.total),
        },
      },
      table: {
        columns: ["Description", "Qty", "Unit price", "Amount"],
        right: [1, 2, 3],
        rows: r.lines.map((l) => [l.description || "—", formatNumber(l.quantity, { decimals: 2 }), money2(l.unitPrice), money2(l.amount)]),
      },
      footnote:
        r.discount > 0
          ? `Subtotal ${money2(r.subtotal)} − discount ${money2(r.discount)} = ${money2(r.discountedSubtotal)}, then ${formatNumber(r.taxRate, { decimals: 1 })}% tax.`
          : `Subtotal ${money2(r.subtotal)}, then ${formatNumber(r.taxRate, { decimals: 1 })}% tax.`,
    };
  },
  formula: "Total = (Σ quantity × unit price − discount) × (1 + tax rate)",
  assumptions: [
    "Discount applies to the subtotal before tax; tax applies after the discount.",
    "Deposit is a share of the tax-inclusive total; the balance is due on delivery.",
  ],
  faq: [
    {
      q: "Should I charge a deposit?",
      a: "For project work, 30–50% up front is standard and protects your cash flow. Set the deposit field to see what to request on the quote.",
    },
    {
      q: "Is tax charged before or after a discount?",
      a: "After. Sales tax and VAT are calculated on the discounted amount the customer actually pays.",
    },
    {
      q: "Can I use this for a quote rather than an invoice?",
      a: "Yes — a quote is the same arithmetic. Save the scenario as 'Quote — …' and send it before work starts.",
    },
  ],
  related: ["vat-sales-tax", "freelance-tax", "currency-converter"],
};

/* ------------------------------------------------------------------ */
/*  9. Currency Converter                                               */
/* ------------------------------------------------------------------ */

const currencyConverter: CalculatorDef = {
  slug: "currency-converter",
  name: "Currency Converter",
  shortName: "Currency converter",
  tagline: "Cross-rates and fees, without the markup mystery.",
  description:
    "Convert between 11 currencies through a USD base, see the mid-market and effective rate, and account for conversion fees. Comes with editable sample rates.",
  category: "business",
  icon: "globe",
  fields: [
    { key: "amount", label: "Amount", type: "money", min: 0, step: 50 },
    { key: "from", label: "From", type: "select", options: currencyOptions },
    { key: "to", label: "To", type: "select", options: currencyOptions },
    { key: "feePct", label: "Conversion fee", type: "percent", min: 0, max: 100, step: 0.1, hint: "Bank or card markup" },
  ],
  defaults: { amount: 1500, from: "USD", to: "EUR", feePct: 1.5 },
  compute: (i) => {
    const r = calcCurrency({
      amount: num(i.amount),
      from: str(i.from, "USD"),
      to: str(i.to, "EUR"),
      rates: CURRENCY_SAMPLE_RATES,
      feePct: num(i.feePct),
    });
    const toSym = CURRENCIES.find((c) => c.code === r.to)?.symbol ?? "";
    const fromSym = CURRENCIES.find((c) => c.code === r.from)?.symbol ?? "";
    const fmtTo = (v: number) => formatMoney(v, { symbol: toSym, locale: "en-US", decimals: 2 });
    const fmtFrom = (v: number) => formatMoney(v, { symbol: fromSym, locale: "en-US", decimals: 2 });
    return {
      metrics: [
        { label: `Converted to ${r.to}`, value: r.valid ? fmtTo(r.convertedAfterFee) : "—", raw: r.convertedAfterFee, unit: "currency", hint: r.feePct > 0 ? `After ${formatNumber(r.feePct, { decimals: 1 })}% fee` : "No fee" },
        { label: "Exchange rate", value: r.valid ? `1 ${r.from} = ${formatNumber(r.rate, { decimals: 4 })} ${r.to}` : "—", raw: r.rate, unit: "number" },
        { label: "Conversion fee", value: r.valid ? fmtFrom(r.fee) : "—", raw: r.fee, unit: "currency" },
        { label: "Effective rate", value: r.valid ? formatNumber(r.effectiveRate, { decimals: 4 }) : "—", raw: r.effectiveRate, unit: "number", hint: `Mid-market ${formatNumber(r.rate, { decimals: 4 })}` },
      ],
      chart: {
        donut: {
          segments: [
            { label: `Converted (${r.to})`, value: r.convertedAfterFee, tone: 1 },
            { label: "Fee", value: r.valid ? r.converted - r.convertedAfterFee : 0, tone: 3 },
          ],
          centerLabel: "Received",
          centerValue: r.valid ? fmtTo(r.convertedAfterFee) : "—",
        },
      },
      table: {
        columns: ["Currency", "1 USD in", "Rate", "1 unit in USD"],
        right: [1, 2, 3],
        rows: CURRENCIES.filter((c) => c.code !== "USD").map((c) => [
          `${c.code} · ${c.label}`,
          formatNumber(c.rate, { decimals: 2 }),
          `${formatNumber(c.rate, { decimals: 2 })} ${c.code}`,
          formatNumber(1 / c.rate, { decimals: 4 }),
        ]),
      },
      footnote: "Sample rates: units of currency per 1 USD, fixed as editable data. Replace CURRENCY_SAMPLE_RATES with a live feed for production.",
    };
  },
  formula: "Converted = amount ÷ rate(from) × rate(to), minus any conversion fee",
  assumptions: [
    "All pairs are cross-rated through USD using the sample rate table in the registry.",
    "Fees are deducted from the amount before conversion, like most bank and card markups.",
  ],
  faq: [
    {
      q: "Why does my bank give a worse rate than this?",
      a: "Banks and cards add a spread on top of the mid-market rate. Enter that markup in the fee field to see the effective rate you actually get.",
    },
    {
      q: "Are the rates live?",
      a: "No — Finboard is a self-contained template with no backend. The rate table is sample data you can edit or wire to any exchange-rate API.",
    },
    {
      q: "How do I convert from EUR to KRW?",
      a: "Pick EUR as 'from' and KRW as 'to'. The engine converts through USD: 100 EUR → 1 USD base → KRW.",
    },
  ],
  related: ["invoice-quote", "vat-sales-tax", "freelance-tax"],
};

/* ------------------------------------------------------------------ */
/*  10. Compound Interest                                               */
/* ------------------------------------------------------------------ */

const compoundInterest: CalculatorDef = {
  slug: "compound-interest",
  name: "Compound Interest Calculator",
  shortName: "Compound interest",
  tagline: "Compounding frequency, APY and the doubling date — made visible.",
  description:
    "See how a lump sum and monthly contributions grow at daily, monthly, quarterly or annual compounding, with APY and the years it takes to double.",
  category: "saving",
  icon: "trending",
  fields: [
    { key: "principal", label: "Starting principal", type: "money", min: 0, step: 500 },
    { key: "monthlyContribution", label: "Monthly contribution", type: "money", min: 0, step: 50 },
    { key: "annualRate", label: "Annual interest rate", type: "percent", min: -50, max: 100, step: 0.25 },
    { key: "years", label: "Years", type: "number", min: 0, max: 80, step: 1 },
    {
      key: "compounding",
      label: "Compounding",
      type: "select",
      options: [
        { value: "daily", label: "Daily" },
        { value: "monthly", label: "Monthly" },
        { value: "quarterly", label: "Quarterly" },
        { value: "annually", label: "Annually" },
      ],
    },
  ],
  defaults: { principal: 10000, monthlyContribution: 300, annualRate: 6, years: 20, compounding: "monthly" },
  compute: (i) => {
    const r = calcCompound({
      principal: num(i.principal),
      monthlyContribution: num(i.monthlyContribution),
      annualRate: num(i.annualRate),
      years: num(i.years),
      compounding: str(i.compounding, "monthly") as never,
    });
    return {
      metrics: [
        { label: "Final value", value: money(r.finalValue), raw: r.finalValue, unit: "currency", hint: `After ${r.years} years` },
        { label: "Total interest", value: money(r.totalInterest), raw: r.totalInterest, unit: "currency", hint: `${pct1(r.apy)} APY` },
        { label: "Effective APY", value: pct1(r.apy), raw: r.apy, unit: "percent", hint: `${formatNumber(r.annualRate, { decimals: 2 })}% nominal` },
        { label: "Total invested", value: money(r.totalInvested), raw: r.totalInvested, unit: "currency", hint: r.doublingYears ? `Doubles in ~${formatNumber(r.doublingYears, { decimals: 1 })} yrs (rule of 72)` : undefined },
      ],
      chart: {
        donut: {
          segments: [
            { label: "Principal", value: r.principal, tone: 2 },
            { label: "Contributions", value: r.totalContributions, tone: 1 },
            { label: "Interest", value: Math.max(0, r.totalInterest), tone: 3 },
          ],
          centerLabel: "Final value",
          centerValue: money(r.finalValue),
        },
        line: {
          title: "Balance over time",
          xLabel: (m) => (m === 0 ? "Now" : `${Math.round(m / 12)}y`),
          series: [
            { name: "Balance", tone: 1, points: r.series.map((p) => ({ x: p.month, y: p.balance })) },
            {
              name: "Invested",
              tone: 2,
              points: r.series.map((p) => ({ x: p.month, y: r.principal + r.monthlyContribution * p.month })),
            },
          ],
        },
      },
    };
  },
  formula: "A = P(1 + r/p)ᵖⁿ + PMT × ((1 + r/p)ᵖⁿ − 1) ÷ ((1 + r/p)ᵖ − 1) · APY = (1 + r/p)ᵖ − 1",
  assumptions: [
    "Contributions are added at month end; the monthly growth factor is (1 + r/p)^(p/12).",
    "No taxes, fees or inflation are applied inside the projection — use the Retirement Projection calculator for an inflation-adjusted view.",
  ],
  faq: [
    {
      q: "How often should interest compound?",
      a: "More frequent compounding gives a slightly higher APY at the same nominal rate. At 5%, daily compounding yields 5.13% APY versus 5.00% annual — small, but it adds up over decades.",
    },
    {
      q: "What is the rule of 72?",
      a: "Divide 72 by the annual rate to estimate the years to double your money. At 6%, about 12 years; at 9%, about 8.",
    },
    {
      q: "What is the difference between APY and the nominal rate?",
      a: "APY includes the effect of compounding within the year; the nominal rate does not. Compare products by APY.",
    },
  ],
  related: ["savings-runway", "retirement-projection", "loan-mortgage"],
};

/* ------------------------------------------------------------------ */
/*  Registry                                                            */
/* ------------------------------------------------------------------ */

export const CALCULATORS: CalculatorDef[] = [
  takeHomePay,
  freelanceTax,
  loanMortgage,
  savingsRunway,
  incomeTaxBrackets,
  vatSalesTax,
  retirementProjection,
  invoiceQuote,
  currencyConverter,
  compoundInterest,
];

export const CALCULATOR_MAP: Record<string, CalculatorDef> = Object.fromEntries(
  CALCULATORS.map((c) => [c.slug, c]),
);

export function getCalculator(slug: string): CalculatorDef | undefined {
  return CALCULATOR_MAP[slug];
}

export function calculatorsByCategory(category: CalculatorCategory | "all"): CalculatorDef[] {
  return category === "all" ? CALCULATORS : CALCULATORS.filter((c) => c.category === category);
}

/** Fields visible for the current input values (handles conditional fields). */
export function visibleFields(def: CalculatorDef, inputs: CalculatorInputs): FieldDef[] {
  return def.fields.filter((f) => !f.when || String(inputs[f.when.key] ?? "") === f.when.equals);
}

/** Defaults merged with any stored inputs, so older saved scenarios keep working. */
export function withDefaults(def: CalculatorDef, inputs: CalculatorInputs | undefined): CalculatorInputs {
  return { ...def.defaults, ...(inputs || {}) };
}

export function computeView(slug: string, inputs: CalculatorInputs): CalcView | null {
  const def = CALCULATOR_MAP[slug];
  if (!def) return null;
  try {
    return def.compute(withDefaults(def, inputs));
  } catch {
    return null;
  }
}

/** One-line summary used on dashboard cards and in comparison tables. */
export function summarize(slug: string, inputs: CalculatorInputs): { primary: Metric | null; metrics: Metric[] } {
  const view = computeView(slug, inputs);
  if (!view) return { primary: null, metrics: [] };
  return { primary: view.metrics[0] ?? null, metrics: view.metrics };
}
