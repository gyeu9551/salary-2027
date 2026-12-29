/*!
 * Finboard — Calculation Engine v2.0
 * src/lib/engine/calculators.ts
 *
 * Pure, dependency-free, deterministic functions. No DOM, no React, no I/O.
 * The same module runs in the browser, in Node test runs, and in server builds.
 *
 * Carried over from CalcBoard v1 (4 calculators) and extended to 10 for Finboard.
 */

/* ------------------------------------------------------------------ *
 *  Shared helpers
 * ------------------------------------------------------------------ */

export type PayFrequency = "annual" | "monthly" | "semimonthly" | "biweekly" | "weekly";

export const PAY_PERIODS: Record<PayFrequency, number> = {
  annual: 1,
  monthly: 12,
  semimonthly: 24,
  biweekly: 26,
  weekly: 52,
};

function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function nonNegative(value: unknown): number {
  return Math.max(0, toNumber(value, 0));
}

function pct(value: unknown): number {
  return clamp(toNumber(value, 0), 0, 100);
}

export interface SeriesPoint {
  month: number;
  balance: number;
}

/* ------------------------------------------------------------------ *
 *  1) Salary / Take-Home Pay
 * ------------------------------------------------------------------ */

export interface SalaryInput {
  annualSalary?: number;
  bonus?: number;
  retirementPct?: number;
  taxRate?: number;
  socialRate?: number;
  payFrequency?: PayFrequency;
}

export interface SalaryResult {
  grossAnnual: number;
  retirement: number;
  taxableIncome: number;
  incomeTax: number;
  social: number;
  netAnnual: number;
  netMonthly: number;
  netPerPaycheck: number;
  totalDeductions: number;
  periodsPerYear: number;
  payFrequency: PayFrequency;
  takeHomePct: number;
  breakdown: { net: number; retirement: number; tax: number; social: number };
}

export function calcSalary(input: SalaryInput = {}): SalaryResult {
  const salary = nonNegative(input.annualSalary);
  const bonus = nonNegative(input.bonus);
  const retirementRate = pct(input.retirementPct);
  const taxRate = pct(input.taxRate);
  const socialRate = pct(input.socialRate);
  const frequency: PayFrequency =
    input.payFrequency && PAY_PERIODS[input.payFrequency] !== undefined ? input.payFrequency : "monthly";
  const periods = PAY_PERIODS[frequency];

  const grossAnnual = salary + bonus;
  const retirement = (grossAnnual * retirementRate) / 100;
  const taxableIncome = Math.max(0, grossAnnual - retirement);
  const incomeTax = (taxableIncome * taxRate) / 100;
  const social = (grossAnnual * socialRate) / 100;
  const netAnnual = Math.max(0, grossAnnual - retirement - incomeTax - social);
  const totalDeductions = grossAnnual - netAnnual;
  const netMonthly = netAnnual / 12;
  const netPerPaycheck = netAnnual / periods;

  const share = (amount: number) => (grossAnnual > 0 ? (amount / grossAnnual) * 100 : 0);

  return {
    grossAnnual,
    retirement,
    taxableIncome,
    incomeTax,
    social,
    netAnnual,
    netMonthly,
    netPerPaycheck,
    totalDeductions,
    periodsPerYear: periods,
    payFrequency: frequency,
    takeHomePct: share(netAnnual),
    breakdown: {
      net: share(netAnnual),
      retirement: share(retirement),
      tax: share(incomeTax),
      social: share(social),
    },
  };
}

/* ------------------------------------------------------------------ *
 *  2) Freelance Tax Set-Aside
 * ------------------------------------------------------------------ */

export interface FreelanceInput {
  monthlyIncome?: number;
  expensePct?: number;
  fixedExpenses?: number;
  taxRate?: number;
  bufferRate?: number;
}

export interface FreelanceResult {
  monthlyIncome: number;
  expenses: number;
  netIncome: number;
  tax: number;
  buffer: number;
  setAside: number;
  takeHome: number;
  annualIncome: number;
  annualTakeHome: number;
  annualSetAside: number;
  quarterlyTaxReserve: number;
  setAsidePer1000: number;
  effectiveSetAsidePct: number;
  effectiveTaxPct: number;
  breakdown: { takeHome: number; tax: number; buffer: number; expenses: number };
}

export function calcFreelance(input: FreelanceInput = {}): FreelanceResult {
  const income = nonNegative(input.monthlyIncome);
  const expensePct = pct(input.expensePct);
  const fixedExpenses = nonNegative(input.fixedExpenses);
  const taxRate = pct(input.taxRate);
  const bufferRate = pct(input.bufferRate);

  const expenses = Math.min(income, (income * expensePct) / 100 + fixedExpenses);
  const netIncome = Math.max(0, income - expenses);
  const tax = (netIncome * taxRate) / 100;
  const buffer = (netIncome * bufferRate) / 100;
  const takeHome = Math.max(0, netIncome - tax - buffer);
  const setAside = tax + buffer;

  const shareOfIncome = (amount: number) => (income > 0 ? (amount / income) * 100 : 0);

  return {
    monthlyIncome: income,
    expenses,
    netIncome,
    tax,
    buffer,
    setAside,
    takeHome,
    annualIncome: income * 12,
    annualTakeHome: takeHome * 12,
    annualSetAside: setAside * 12,
    quarterlyTaxReserve: tax * 3,
    setAsidePer1000: income > 0 ? (setAside / income) * 1000 : 0,
    effectiveSetAsidePct: shareOfIncome(setAside),
    effectiveTaxPct: shareOfIncome(tax),
    breakdown: {
      takeHome: shareOfIncome(takeHome),
      tax: shareOfIncome(tax),
      buffer: shareOfIncome(buffer),
      expenses: shareOfIncome(expenses),
    },
  };
}

/* ------------------------------------------------------------------ *
 *  3) Loan / Mortgage Amortization
 * ------------------------------------------------------------------ */

export interface LoanInput {
  amount?: number;
  annualRate?: number;
  years?: number;
  extraMonthly?: number;
}

export interface AmortRow {
  year: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface LoanResult {
  principal: number;
  annualRate: number;
  termMonths: number;
  monthlyPayment: number;
  extraMonthly: number;
  monthlyOutOfPocket: number;
  payoffMonths: number;
  payoffYears: number;
  payoffRemainderMonths: number;
  totalInterest: number;
  totalPaid: number;
  interestSaved: number;
  monthsSaved: number;
  interestPct: number;
  principalPct: number;
  schedule: AmortRow[];
  series: SeriesPoint[];
}

function runAmortization(
  principal: number,
  monthlyRate: number,
  termMonths: number,
  payment: number,
  extraMonthly: number,
) {
  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;
  let month = 0;
  const schedule: AmortRow[] = [];
  const series: SeriesPoint[] = [{ month: 0, balance }];
  let yearRow = { payment: 0, principal: 0, interest: 0 };

  while (balance > 0.005 && month < termMonths) {
    month += 1;
    const interest = balance * monthlyRate;
    let principalPart = payment - interest;
    if (principalPart < 0) principalPart = 0;
    let extraPart = extraMonthly;

    if (principalPart + extraPart >= balance) {
      principalPart = Math.min(balance, principalPart);
      extraPart = Math.max(0, balance - principalPart);
    }

    const principalPaid = principalPart + extraPart;
    const paid = interest + principalPaid;

    balance -= principalPaid;
    if (balance < 0.005) balance = 0;

    totalInterest += interest;
    totalPaid += paid;

    yearRow.payment += paid;
    yearRow.principal += principalPaid;
    yearRow.interest += interest;

    series.push({ month, balance });

    if (month % 12 === 0 || balance === 0) {
      schedule.push({
        year: Math.ceil(month / 12),
        payment: yearRow.payment,
        principal: yearRow.principal,
        interest: yearRow.interest,
        balance,
      });
      yearRow = { payment: 0, principal: 0, interest: 0 };
    }
  }

  return { month, balance, totalInterest, totalPaid, schedule, series };
}

export function calcLoan(input: LoanInput = {}): LoanResult {
  const principal = nonNegative(input.amount);
  const annualRate = clamp(toNumber(input.annualRate, 0), 0, 100);
  const years = clamp(toNumber(input.years, 0), 0, 60);
  const extraMonthly = nonNegative(input.extraMonthly);
  const termMonths = Math.round(years * 12);
  const monthlyRate = annualRate / 100 / 12;

  const empty: LoanResult = {
    principal,
    annualRate,
    termMonths,
    monthlyPayment: 0,
    extraMonthly,
    monthlyOutOfPocket: 0,
    payoffMonths: 0,
    payoffYears: 0,
    payoffRemainderMonths: 0,
    totalInterest: 0,
    totalPaid: 0,
    interestSaved: 0,
    monthsSaved: 0,
    interestPct: 0,
    principalPct: 0,
    schedule: [],
    series: [{ month: 0, balance: principal }],
  };

  if (principal <= 0 || termMonths <= 0) return empty;

  let payment: number;
  if (monthlyRate === 0) {
    payment = principal / termMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, termMonths);
    payment = (principal * monthlyRate * factor) / (factor - 1);
  }

  const result = runAmortization(principal, monthlyRate, termMonths, payment, extraMonthly);
  const baseline =
    extraMonthly > 0 ? runAmortization(principal, monthlyRate, termMonths, payment, 0) : result;

  const interestSaved = Math.max(0, baseline.totalInterest - result.totalInterest);
  const monthsSaved = Math.max(0, termMonths - result.month);

  return {
    principal,
    annualRate,
    termMonths,
    monthlyPayment: payment,
    extraMonthly,
    monthlyOutOfPocket: payment + extraMonthly,
    payoffMonths: result.month,
    payoffYears: Math.floor(result.month / 12),
    payoffRemainderMonths: result.month % 12,
    totalInterest: result.totalInterest,
    totalPaid: result.totalPaid,
    interestSaved,
    monthsSaved,
    interestPct: result.totalPaid > 0 ? (result.totalInterest / result.totalPaid) * 100 : 0,
    principalPct: result.totalPaid > 0 ? (principal / result.totalPaid) * 100 : 0,
    schedule: result.schedule,
    series: result.series,
  };
}

/* ------------------------------------------------------------------ *
 *  4a) Savings Growth
 * ------------------------------------------------------------------ */

export interface SavingsInput {
  startingBalance?: number;
  monthlyContribution?: number;
  annualReturn?: number;
  years?: number;
}

export interface SavingsResult {
  startingBalance: number;
  monthlyContribution: number;
  annualReturn: number;
  years: number;
  months: number;
  finalValue: number;
  totalContributed: number;
  totalInvested: number;
  interestEarned: number;
  growthPct: number;
  series: SeriesPoint[];
}

export function calcSavings(input: SavingsInput = {}): SavingsResult {
  const startingBalance = nonNegative(input.startingBalance);
  const monthlyContribution = nonNegative(input.monthlyContribution);
  const annualReturn = clamp(toNumber(input.annualReturn, 0), -50, 100);
  const years = clamp(toNumber(input.years, 0), 0, 60);
  const months = Math.round(years * 12);
  const monthlyRate = annualReturn / 100 / 12;

  const series: SeriesPoint[] = [{ month: 0, balance: startingBalance }];
  let balance = startingBalance;
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + monthlyRate) + monthlyContribution;
    series.push({ month: m, balance });
  }

  const totalContributed = monthlyContribution * months;
  const totalInvested = startingBalance + totalContributed;
  const interestEarned = balance - totalInvested;
  const growthPct = totalInvested > 0 ? (interestEarned / totalInvested) * 100 : 0;

  return {
    startingBalance,
    monthlyContribution,
    annualReturn,
    years,
    months,
    finalValue: balance,
    totalContributed,
    totalInvested,
    interestEarned,
    growthPct,
    series,
  };
}

/* ------------------------------------------------------------------ *
 *  4b) Cash Runway
 * ------------------------------------------------------------------ */

export interface RunwayInput {
  cashOnHand?: number;
  monthlyExpenses?: number;
  monthlyIncome?: number;
  now?: Date | string;
}

export interface RunwayResult {
  cashOnHand: number;
  monthlyExpenses: number;
  monthlyIncome: number;
  monthlyBurn: number;
  monthlySurplus: number;
  sustainable: boolean;
  months: number;
  runwayDate: Date | null;
  horizonMonths: number;
  series: SeriesPoint[];
}

function addFractionalMonths(date: Date, months: number): Date {
  const whole = Math.floor(months);
  const fraction = months - whole;
  const day = date.getDate();
  const out = new Date(date.getTime());
  out.setDate(1);
  out.setMonth(out.getMonth() + whole);
  const lastDay = new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate();
  out.setDate(Math.min(day, lastDay) + Math.round(fraction * 30));
  return out;
}

export function calcRunway(input: RunwayInput = {}): RunwayResult {
  const cash = nonNegative(input.cashOnHand);
  const expenses = nonNegative(input.monthlyExpenses);
  const income = nonNegative(input.monthlyIncome);
  let now = input.now ? new Date(input.now) : new Date();
  if (Number.isNaN(now.getTime())) now = new Date();

  const monthlyBurn = Math.max(0, expenses - income);
  const monthlySurplus = Math.max(0, income - expenses);
  const sustainable = monthlyBurn <= 0;
  const months = sustainable ? Infinity : cash > 0 ? cash / monthlyBurn : 0;
  const runwayDate = sustainable || !Number.isFinite(months) ? null : addFractionalMonths(now, months);

  let horizon: number;
  if (sustainable) {
    horizon = 12;
  } else if (months <= 0) {
    horizon = 1;
  } else {
    horizon = Math.min(60, Math.max(6, Math.ceil(months)));
  }

  const series: SeriesPoint[] = [{ month: 0, balance: cash }];
  let balance = cash;
  let m = 0;
  while (m < horizon && m < 600) {
    m += 1;
    balance = balance - monthlyBurn + (sustainable ? monthlySurplus : 0);
    if (!sustainable && balance < 0) balance = 0;
    series.push({ month: m, balance });
    if (!sustainable && balance === 0) break;
  }

  return {
    cashOnHand: cash,
    monthlyExpenses: expenses,
    monthlyIncome: income,
    monthlyBurn,
    monthlySurplus,
    sustainable,
    months,
    runwayDate,
    horizonMonths: horizon,
    series,
  };
}

/* ------------------------------------------------------------------ *
 *  5) Income Tax Brackets (progressive marginal rates)
 * ------------------------------------------------------------------ *
 *  Default tables: US federal income tax, tax year 2025
 *  (IRS Rev. Proc. 2024-40 brackets; standard deduction as amended by
 *  the One Big Beautiful Bill Act — $15,750 single / $31,500 joint /
 *  $23,625 head of household). Tables are data: pass your own to
 *  support any country or year.
 * ------------------------------------------------------------------ */

export type FilingStatus = "single" | "married_joint" | "head_of_household";

export interface TaxBracket {
  rate: number; // percent, e.g. 22
  upTo: number; // upper bound of taxable income for this bracket (Infinity for the top)
}

export const US_TAX_YEAR = 2025;

export const US_FEDERAL_BRACKETS: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { rate: 10, upTo: 11925 },
    { rate: 12, upTo: 48475 },
    { rate: 22, upTo: 103350 },
    { rate: 24, upTo: 197300 },
    { rate: 32, upTo: 250525 },
    { rate: 35, upTo: 626350 },
    { rate: 37, upTo: Infinity },
  ],
  married_joint: [
    { rate: 10, upTo: 23850 },
    { rate: 12, upTo: 96950 },
    { rate: 22, upTo: 206700 },
    { rate: 24, upTo: 394600 },
    { rate: 32, upTo: 501050 },
    { rate: 35, upTo: 751600 },
    { rate: 37, upTo: Infinity },
  ],
  head_of_household: [
    { rate: 10, upTo: 17000 },
    { rate: 12, upTo: 64850 },
    { rate: 22, upTo: 103350 },
    { rate: 24, upTo: 197300 },
    { rate: 32, upTo: 250500 },
    { rate: 35, upTo: 626350 },
    { rate: 37, upTo: Infinity },
  ],
};

export const US_STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 15750,
  married_joint: 31500,
  head_of_household: 23625,
};

export interface IncomeTaxInput {
  annualIncome?: number;
  filingStatus?: FilingStatus;
  preTaxDeductions?: number;
  itemizedDeductions?: number; // when > 0 and > standard deduction, used instead
  brackets?: TaxBracket[];
  standardDeduction?: number;
}

export interface BracketSlice {
  rate: number;
  from: number;
  to: number;
  taxedAmount: number;
  tax: number;
  cumulativeTax: number;
}

export interface IncomeTaxResult {
  annualIncome: number;
  filingStatus: FilingStatus;
  preTaxDeductions: number;
  standardDeduction: number;
  deductionUsed: number;
  taxableIncome: number;
  totalTax: number;
  effectiveRate: number;
  marginalRate: number;
  afterTaxIncome: number;
  monthlyWithholding: number;
  monthlyAfterTax: number;
  brackets: BracketSlice[];
}

export function calcIncomeTax(input: IncomeTaxInput = {}): IncomeTaxResult {
  const annualIncome = nonNegative(input.annualIncome);
  const status: FilingStatus = input.filingStatus && US_FEDERAL_BRACKETS[input.filingStatus] ? input.filingStatus : "single";
  const preTax = nonNegative(input.preTaxDeductions);
  const bracketTable = input.brackets && input.brackets.length ? input.brackets : US_FEDERAL_BRACKETS[status];
  const standard =
    input.standardDeduction !== undefined ? nonNegative(input.standardDeduction) : US_STANDARD_DEDUCTION[status];
  const itemized = nonNegative(input.itemizedDeductions);
  const deductionUsed = itemized > standard ? itemized : standard;

  const taxableIncome = Math.max(0, annualIncome - preTax - deductionUsed);

  let floor = 0;
  let totalTax = 0;
  let marginalRate = 0;
  const slices: BracketSlice[] = [];

  for (const bracket of bracketTable) {
    const ceiling = bracket.upTo;
    const amountInBracket = Math.max(0, Math.min(taxableIncome, ceiling) - floor);
    const tax = (amountInBracket * bracket.rate) / 100;
    totalTax += tax;
    if (amountInBracket > 0) marginalRate = bracket.rate;
    slices.push({
      rate: bracket.rate,
      from: floor,
      to: ceiling,
      taxedAmount: amountInBracket,
      tax,
      cumulativeTax: totalTax,
    });
    floor = ceiling;
    if (taxableIncome <= ceiling) break;
  }

  const effectiveRate = annualIncome > 0 ? (totalTax / annualIncome) * 100 : 0;
  const afterTaxIncome = Math.max(0, annualIncome - preTax - totalTax);

  return {
    annualIncome,
    filingStatus: status,
    preTaxDeductions: preTax,
    standardDeduction: standard,
    deductionUsed,
    taxableIncome,
    totalTax,
    effectiveRate,
    marginalRate,
    afterTaxIncome,
    monthlyWithholding: totalTax / 12,
    monthlyAfterTax: afterTaxIncome / 12,
    brackets: slices,
  };
}

/* ------------------------------------------------------------------ *
 *  6) VAT / Sales Tax (add or remove tax)
 * ------------------------------------------------------------------ */

export interface VatInput {
  amount?: number;
  rate?: number;
  mode?: "add" | "remove";
}

export interface VatResult {
  amount: number;
  rate: number;
  mode: "add" | "remove";
  net: number;
  tax: number;
  gross: number;
  taxShareOfGross: number;
}

export function calcVat(input: VatInput = {}): VatResult {
  const amount = nonNegative(input.amount);
  const rate = clamp(toNumber(input.rate, 0), 0, 100);
  const mode: "add" | "remove" = input.mode === "remove" ? "remove" : "add";

  let net: number;
  let tax: number;
  let gross: number;

  if (mode === "remove") {
    gross = amount;
    net = amount / (1 + rate / 100);
    tax = gross - net;
  } else {
    net = amount;
    tax = (amount * rate) / 100;
    gross = net + tax;
  }

  return {
    amount,
    rate,
    mode,
    net,
    tax,
    gross,
    taxShareOfGross: gross > 0 ? (tax / gross) * 100 : 0,
  };
}

/* ------------------------------------------------------------------ *
 *  7) Retirement Projection
 * ------------------------------------------------------------------ */

export interface RetirementInput {
  currentAge?: number;
  retirementAge?: number;
  currentSavings?: number;
  monthlyContribution?: number;
  annualReturn?: number;
  inflationRate?: number;
  annualIncome?: number;
}

export interface RetirementYearPoint {
  year: number;
  age: number;
  balance: number;
  realBalance: number;
  contributions: number;
}

export interface RetirementResult {
  currentAge: number;
  retirementAge: number;
  yearsToRetirement: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturn: number;
  inflationRate: number;
  projectedNestEgg: number;
  inflationAdjustedValue: number;
  totalContributions: number;
  investmentGrowth: number;
  annualWithdrawal: number;
  monthlyWithdrawal: number;
  replacementRatePct: number;
  series: RetirementYearPoint[];
}

export function calcRetirement(input: RetirementInput = {}): RetirementResult {
  const currentAge = clamp(toNumber(input.currentAge, 30), 0, 100);
  const retirementAge = clamp(toNumber(input.retirementAge, 65), 0, 100);
  const currentSavings = nonNegative(input.currentSavings);
  const monthlyContribution = nonNegative(input.monthlyContribution);
  const annualReturn = clamp(toNumber(input.annualReturn, 6), -50, 100);
  const inflationRate = clamp(toNumber(input.inflationRate, 2.5), -10, 30);
  const annualIncome = nonNegative(input.annualIncome);
  const yearsToRetirement = Math.max(0, Math.round(retirementAge - currentAge));
  const months = yearsToRetirement * 12;
  const monthlyRate = annualReturn / 100 / 12;

  let balance = currentSavings;
  let contributed = 0;
  const series: RetirementYearPoint[] = [
    {
      year: 0,
      age: currentAge,
      balance: currentSavings,
      realBalance: currentSavings,
      contributions: 0,
    },
  ];

  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + monthlyRate) + monthlyContribution;
    contributed += monthlyContribution;
    if (m % 12 === 0 || m === months) {
      const year = Math.ceil(m / 12);
      const deflator = Math.pow(1 + inflationRate / 100, m / 12);
      series.push({
        year,
        age: currentAge + year,
        balance,
        realBalance: deflator > 0 ? balance / deflator : balance,
        contributions: contributed,
      });
    }
  }

  const projectedNestEgg = balance;
  const inflationAdjustedValue = projectedNestEgg / Math.pow(1 + inflationRate / 100, yearsToRetirement);
  const totalContributions = contributed + currentSavings;
  const investmentGrowth = projectedNestEgg - totalContributions;
  const annualWithdrawal = projectedNestEgg * 0.04;
  const monthlyWithdrawal = annualWithdrawal / 12;

  return {
    currentAge,
    retirementAge,
    yearsToRetirement,
    currentSavings,
    monthlyContribution,
    annualReturn,
    inflationRate,
    projectedNestEgg,
    inflationAdjustedValue,
    totalContributions,
    investmentGrowth,
    annualWithdrawal,
    monthlyWithdrawal,
    replacementRatePct: annualIncome > 0 ? (annualWithdrawal / annualIncome) * 100 : 0,
    series,
  };
}

/* ------------------------------------------------------------------ *
 *  8) Invoice & Quote
 * ------------------------------------------------------------------ */

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceInput {
  items?: InvoiceItem[];
  taxRate?: number;
  discountPct?: number;
  depositPct?: number;
}

export interface InvoiceLine extends InvoiceItem {
  amount: number;
}

export interface InvoiceResult {
  lines: InvoiceLine[];
  itemCount: number;
  subtotal: number;
  discount: number;
  discountedSubtotal: number;
  tax: number;
  total: number;
  depositDue: number;
  balanceDue: number;
  taxRate: number;
  discountPct: number;
  depositPct: number;
}

export function calcInvoice(input: InvoiceInput = {}): InvoiceResult {
  const items = Array.isArray(input.items) ? input.items : [];
  const taxRate = clamp(toNumber(input.taxRate, 0), 0, 100);
  const discountPct = clamp(toNumber(input.discountPct, 0), 0, 100);
  const depositPct = clamp(toNumber(input.depositPct, 0), 0, 100);

  const lines: InvoiceLine[] = items.map((item) => {
    const quantity = nonNegative(item?.quantity);
    const unitPrice = nonNegative(item?.unitPrice);
    return {
      description: String(item?.description ?? "").trim(),
      quantity,
      unitPrice,
      amount: quantity * unitPrice,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const discount = (subtotal * discountPct) / 100;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = (discountedSubtotal * taxRate) / 100;
  const total = discountedSubtotal + tax;
  const depositDue = (total * depositPct) / 100;

  return {
    lines,
    itemCount: lines.length,
    subtotal,
    discount,
    discountedSubtotal,
    tax,
    total,
    depositDue,
    balanceDue: total - depositDue,
    taxRate,
    discountPct,
    depositPct,
  };
}

/* ------------------------------------------------------------------ *
 *  9) Currency Converter
 * ------------------------------------------------------------------ *
 *  Rates are "units of currency per 1 USD". They are sample data supplied
 *  by the caller (see CURRENCY_SAMPLE_RATES in the registry) — the engine
 *  is pure math so live rates can be dropped in without touching it.
 * ------------------------------------------------------------------ */

export interface CurrencyInput {
  amount?: number;
  from?: string;
  to?: string;
  rates?: Record<string, number>; // units per 1 USD
  feePct?: number;
}

export interface CurrencyResult {
  amount: number;
  from: string;
  to: string;
  rate: number; // from -> to
  inverseRate: number;
  feePct: number;
  fee: number;
  converted: number;
  convertedAfterFee: number;
  effectiveRate: number;
  valid: boolean;
}

export function calcCurrency(input: CurrencyInput = {}): CurrencyResult {
  const amount = nonNegative(input.amount);
  const from = String(input.from ?? "USD").toUpperCase();
  const to = String(input.to ?? "EUR").toUpperCase();
  const rates = input.rates || {};
  const feePct = clamp(toNumber(input.feePct, 0), 0, 100);

  const fromPerUsd = rates[from];
  const toPerUsd = rates[to];
  const valid = !!fromPerUsd && !!toPerUsd && fromPerUsd > 0 && toPerUsd > 0;

  const rate = valid ? toPerUsd / fromPerUsd : 0;
  const fee = (amount * feePct) / 100;
  const converted = amount * rate;
  const convertedAfterFee = Math.max(0, amount - fee) * rate;

  return {
    amount,
    from,
    to,
    rate,
    inverseRate: rate > 0 ? 1 / rate : 0,
    feePct,
    fee,
    converted,
    convertedAfterFee,
    effectiveRate: amount > 0 ? convertedAfterFee / amount : 0,
    valid,
  };
}

/* ------------------------------------------------------------------ *
 *  10) Compound Interest
 * ------------------------------------------------------------------ */

export type CompoundingFrequency = "daily" | "monthly" | "quarterly" | "annually";

export const COMPOUNDING_PERIODS: Record<CompoundingFrequency, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  annually: 1,
};

export interface CompoundInput {
  principal?: number;
  annualRate?: number;
  years?: number;
  compounding?: CompoundingFrequency;
  monthlyContribution?: number;
}

export interface CompoundResult {
  principal: number;
  annualRate: number;
  years: number;
  compounding: CompoundingFrequency;
  monthlyContribution: number;
  finalValue: number;
  totalContributions: number;
  totalInvested: number;
  totalInterest: number;
  apy: number; // effective annual yield, %
  doublingYears: number | null; // rule of 72
  series: SeriesPoint[];
}

export function calcCompound(input: CompoundInput = {}): CompoundResult {
  const principal = nonNegative(input.principal);
  const annualRate = clamp(toNumber(input.annualRate, 0), -50, 100);
  const years = clamp(toNumber(input.years, 0), 0, 80);
  const compounding: CompoundingFrequency =
    input.compounding && COMPOUNDING_PERIODS[input.compounding] ? input.compounding : "monthly";
  const monthlyContribution = nonNegative(input.monthlyContribution);
  const periodsPerYear = COMPOUNDING_PERIODS[compounding];
  const periodRate = annualRate / 100 / periodsPerYear;
  const totalMonths = Math.round(years * 12);

  const series: SeriesPoint[] = [{ month: 0, balance: principal }];
  let balance = principal;
  let contributed = 0;

  // Monthly growth factor implied by the chosen compounding frequency:
  // (1 + r/p)^(p/12). For monthly compounding this is exactly r/12.
  const monthlyGrowth = Math.pow(1 + periodRate, periodsPerYear / 12);

  for (let m = 1; m <= totalMonths; m++) {
    balance = balance * monthlyGrowth + monthlyContribution;
    contributed += monthlyContribution;
    series.push({ month: m, balance });
  }

  const totalInvested = principal + contributed;
  const totalInterest = balance - totalInvested;
  const apy = (Math.pow(1 + periodRate, periodsPerYear) - 1) * 100;
  const doublingYears = annualRate > 0 ? 72 / annualRate : null;

  return {
    principal,
    annualRate,
    years,
    compounding,
    monthlyContribution,
    finalValue: balance,
    totalContributions: contributed,
    totalInvested,
    totalInterest,
    apy,
    doublingYears,
    series,
  };
}

/* ------------------------------------------------------------------ *
 *  Formatting helpers (Intl based, locale + currency aware)
 * ------------------------------------------------------------------ */

export interface MoneyOptions {
  locale?: string;
  currency?: string;
  symbol?: string;
  decimals?: number;
}

export function formatMoney(value: number, options: MoneyOptions = {}): string {
  const locale = options.locale || "en-US";
  const currency = options.currency || "USD";
  const symbol = options.symbol || "";
  const decimals = options.decimals === undefined ? 0 : options.decimals;
  const n = Number.isFinite(Number(value)) ? Number(value) : 0;
  const abs = Math.abs(n);

  try {
    if (symbol) {
      const plain = new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(abs);
      return (n < 0 ? "-" : "") + symbol + plain;
    }
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(n);
  } catch {
    return (n < 0 ? "-" : "") + "$" + abs.toFixed(decimals);
  }
}

export function formatNumber(value: number, options: { locale?: string; decimals?: number } = {}): string {
  const locale = options.locale || "en-US";
  const decimals = options.decimals === undefined ? 0 : options.decimals;
  const n = Number.isFinite(Number(value)) ? Number(value) : 0;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function formatPercent(value: number, options: { locale?: string; decimals?: number } = {}): string {
  const locale = options.locale || "en-US";
  const decimals = options.decimals === undefined ? 1 : options.decimals;
  const n = Number.isFinite(Number(value)) ? Number(value) : 0;
  return (
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(n) + "%"
  );
}

/** Compact money for chart axes: $12.4k, $1.20M */
export function compactMoney(value: number, symbol = "$"): string {
  const n = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}
