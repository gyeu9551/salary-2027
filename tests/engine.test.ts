/*!
 * Finboard — Calculation Engine test suite
 * tests/engine.test.ts — run with `npm test` (Vitest)
 *
 * Part A: 24 tests carried over from CalcBoard v1 (salary, freelance, loan, savings, runway, format).
 * Part B: tests for the six new Finboard calculators (income tax, VAT, retirement, invoice, currency, compound).
 */
import { describe, it, expect } from "vitest";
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
  formatNumber,
  formatPercent,
  compactMoney,
} from "../src/lib/engine/calculators";

function close(actual: number, expected: number, tolerance: number, label = "value") {
  const diff = Math.abs(actual - expected);
  expect(diff, `${label}: expected ${expected} ± ${tolerance}, got ${actual} (diff ${diff})`).toBeLessThanOrEqual(tolerance);
}

/* ================================================================== *
 *  A. Carried over from CalcBoard v1
 * ================================================================== */

describe("salary / take-home pay", () => {
  it("default-like scenario computes every line correctly", () => {
    const r = calcSalary({
      annualSalary: 75000,
      bonus: 5000,
      retirementPct: 6,
      taxRate: 18,
      socialRate: 7.65,
      payFrequency: "biweekly",
    });
    expect(r.grossAnnual).toBe(80000);
    close(r.retirement, 4800, 1e-9, "retirement");
    close(r.taxableIncome, 75200, 1e-9, "taxable");
    close(r.incomeTax, 13536, 1e-9, "income tax");
    close(r.social, 6120, 1e-9, "social");
    close(r.netAnnual, 55544, 1e-9, "net annual");
    close(r.netMonthly, 4628.6666667, 1e-6, "net monthly");
    close(r.netPerPaycheck, 55544 / 26, 1e-9, "biweekly paycheck");
    close(r.totalDeductions, 24456, 1e-9, "deductions");
    close(r.takeHomePct, (55544 / 80000) * 100, 1e-9, "take-home pct");
    expect(r.periodsPerYear).toBe(26);
    expect(r.payFrequency).toBe("biweekly");
    close(r.breakdown.net + r.breakdown.tax + r.breakdown.social + r.breakdown.retirement, 100, 1e-9, "breakdown sums to 100%");
  });

  it("zero rates give net = gross; zero salary gives zeros", () => {
    const r = calcSalary({ annualSalary: 60000, bonus: 0, retirementPct: 0, taxRate: 0, socialRate: 0 });
    expect(r.netAnnual).toBe(60000);
    expect(r.netMonthly).toBe(5000);
    expect(r.netPerPaycheck).toBe(5000);
    expect(r.takeHomePct).toBe(100);
    const z = calcSalary({ annualSalary: 0, bonus: 0, retirementPct: 10, taxRate: 20, socialRate: 5 });
    expect(z.grossAnnual).toBe(0);
    expect(z.netAnnual).toBe(0);
    expect(z.takeHomePct).toBe(0);
  });

  it("pay frequency divisors", () => {
    const base = { annualSalary: 52000, bonus: 0, retirementPct: 0, taxRate: 0, socialRate: 0 };
    expect(calcSalary({ ...base, payFrequency: "annual" }).netPerPaycheck).toBe(52000);
    expect(calcSalary({ ...base, payFrequency: "monthly" }).netPerPaycheck).toBe(52000 / 12);
    expect(calcSalary({ ...base, payFrequency: "semimonthly" }).netPerPaycheck).toBe(52000 / 24);
    expect(calcSalary({ ...base, payFrequency: "biweekly" }).netPerPaycheck).toBe(52000 / 26);
    expect(calcSalary({ ...base, payFrequency: "weekly" }).netPerPaycheck).toBe(52000 / 52);
  });

  it("negative inputs are clamped and rates capped at 100%", () => {
    const r = calcSalary({ annualSalary: -5000, bonus: -100, retirementPct: 150, taxRate: 120, socialRate: 50 });
    expect(r.grossAnnual).toBe(0);
    expect(r.netAnnual).toBe(0);
    expect(r.takeHomePct).toBe(0);
  });
});

describe("freelance tax set-aside", () => {
  it("expenses, tax, buffer and take-home are correct", () => {
    const r = calcFreelance({ monthlyIncome: 8000, expensePct: 15, fixedExpenses: 300, taxRate: 25, bufferRate: 10 });
    close(r.expenses, 1500, 1e-9, "expenses");
    close(r.netIncome, 6500, 1e-9, "net income");
    close(r.tax, 1625, 1e-9, "tax");
    close(r.buffer, 650, 1e-9, "buffer");
    close(r.setAside, 2275, 1e-9, "set aside");
    close(r.takeHome, 4225, 1e-9, "take-home");
    close(r.annualTakeHome, 50700, 1e-9, "annual take-home");
    close(r.quarterlyTaxReserve, 4875, 1e-9, "quarterly tax reserve");
    close(r.setAsidePer1000, 284.375, 1e-9, "set aside per 1000");
    close(r.effectiveSetAsidePct, (2275 / 8000) * 100, 1e-9, "effective set aside pct");
    close(r.breakdown.takeHome + r.breakdown.tax + r.breakdown.buffer + r.breakdown.expenses, 100, 1e-9, "breakdown sums to 100%");
  });

  it("expenses never exceed income and zero income is safe", () => {
    const r = calcFreelance({ monthlyIncome: 500, expensePct: 20, fixedExpenses: 2000, taxRate: 30, bufferRate: 10 });
    expect(r.expenses).toBe(500);
    expect(r.netIncome).toBe(0);
    expect(r.takeHome).toBe(0);
    expect(r.setAsidePer1000).toBe(0);
    const z = calcFreelance({ monthlyIncome: 0, expensePct: 0, fixedExpenses: 0, taxRate: 25, bufferRate: 10 });
    expect(z.takeHome).toBe(0);
    expect(z.breakdown.takeHome).toBe(0);
  });

  it("zero tax and buffer leave all net income as take-home", () => {
    const r = calcFreelance({ monthlyIncome: 10000, expensePct: 0, fixedExpenses: 0, taxRate: 0, bufferRate: 0 });
    expect(r.takeHome).toBe(10000);
    expect(r.annualTakeHome).toBe(120000);
    expect(r.setAside).toBe(0);
  });
});

describe("loan / mortgage amortization", () => {
  it("standard 30-year mortgage matches the textbook payment", () => {
    const r = calcLoan({ amount: 300000, annualRate: 6.5, years: 30, extraMonthly: 0 });
    close(r.monthlyPayment, 1896.20407048, 1e-6, "monthly payment");
    expect(r.termMonths).toBe(360);
    expect(r.payoffMonths).toBe(360);
    expect(r.payoffYears).toBe(30);
    expect(r.payoffRemainderMonths).toBe(0);
    close(r.totalInterest, 382633.46537, 0.02, "total interest");
    close(r.totalPaid, 300000 + r.totalInterest, 1e-6, "total paid = principal + interest");
    close(r.principalPct + r.interestPct, 100, 1e-9, "shares sum to 100");
    expect(r.schedule.length).toBe(30);
    expect(r.series.length).toBe(361);
    expect(r.series[r.series.length - 1].balance).toBe(0);
  });

  it("schedule totals reconcile with principal and total interest", () => {
    const r = calcLoan({ amount: 250000, annualRate: 5.25, years: 15, extraMonthly: 0 });
    const principalSum = r.schedule.reduce((a, row) => a + row.principal, 0);
    const interestSum = r.schedule.reduce((a, row) => a + row.interest, 0);
    close(principalSum, 250000, 0.01, "sum of scheduled principal");
    close(interestSum, r.totalInterest, 0.02, "sum of scheduled interest");
    close(r.schedule[r.schedule.length - 1].balance, 0, 1e-9, "ending balance");
    expect(r.payoffMonths).toBe(180);
  });

  it("extra monthly principal shortens the term and saves interest", () => {
    const base = calcLoan({ amount: 300000, annualRate: 6.5, years: 30, extraMonthly: 0 });
    const extra = calcLoan({ amount: 300000, annualRate: 6.5, years: 30, extraMonthly: 200 });
    expect(extra.monthlyPayment).toBe(base.monthlyPayment);
    close(extra.monthlyOutOfPocket, base.monthlyPayment + 200, 1e-9, "out of pocket");
    expect(extra.payoffMonths).toBeLessThan(base.payoffMonths);
    expect(extra.payoffMonths).toBe(277);
    expect(extra.monthsSaved).toBe(83);
    expect(extra.totalInterest).toBeLessThan(base.totalInterest);
    close(extra.interestSaved, base.totalInterest - extra.totalInterest, 0.02, "interest saved");
    expect(extra.interestSaved).toBeGreaterThan(100000);
    close(extra.totalPaid, 300000 + extra.totalInterest, 0.02, "total paid");
    const principalSum = extra.schedule.reduce((a, row) => a + row.principal, 0);
    close(principalSum, 300000, 0.01, "extra schedule principal");
    close(extra.series[extra.series.length - 1].balance, 0, 1e-9, "paid off");
  });

  it("zero interest is a simple division", () => {
    const r = calcLoan({ amount: 12000, annualRate: 0, years: 2, extraMonthly: 0 });
    close(r.monthlyPayment, 500, 1e-9, "monthly payment");
    expect(r.totalInterest).toBe(0);
    expect(r.totalPaid).toBe(12000);
    expect(r.payoffMonths).toBe(24);
  });

  it("zero principal or zero term returns an empty result", () => {
    const z = calcLoan({ amount: 0, annualRate: 5, years: 30 });
    expect(z.monthlyPayment).toBe(0);
    expect(z.schedule.length).toBe(0);
    expect(z.totalInterest).toBe(0);
    const t = calcLoan({ amount: 100000, annualRate: 5, years: 0 });
    expect(t.monthlyPayment).toBe(0);
    expect(t.payoffMonths).toBe(0);
  });

  it("an extra payment larger than the balance pays it off in one month", () => {
    const r = calcLoan({ amount: 1000, annualRate: 12, years: 5, extraMonthly: 5000 });
    expect(r.payoffMonths).toBe(1);
    close(r.totalInterest, 10, 1e-9, "one month of interest");
    close(r.totalPaid, 1010, 1e-9, "principal + one month interest");
    expect(r.schedule.length).toBe(1);
    expect(r.schedule[0].balance).toBe(0);
  });
});

describe("savings growth", () => {
  it("future value of starting balance plus monthly contributions", () => {
    const r = calcSavings({ startingBalance: 10000, monthlyContribution: 500, annualReturn: 7, years: 10 });
    const i = 0.07 / 12;
    const growth = Math.pow(1 + i, 120);
    const expected = 10000 * growth + 500 * ((growth - 1) / i);
    close(r.finalValue, expected, 1e-6, "future value");
    close(r.finalValue, 106639.01748372, 0.01, "known value");
    expect(r.months).toBe(120);
    expect(r.totalContributed).toBe(60000);
    expect(r.totalInvested).toBe(70000);
    close(r.interestEarned, r.finalValue - 70000, 1e-9, "interest earned");
    close(r.growthPct, (r.interestEarned / 70000) * 100, 1e-9, "growth pct");
    expect(r.series.length).toBe(121);
    close(r.series[0].balance, 10000, 1e-9, "series starts at balance");
    close(r.series[120].balance, r.finalValue, 1e-6, "series ends at final");
  });

  it("zero return equals contributions only", () => {
    const r = calcSavings({ startingBalance: 2000, monthlyContribution: 300, annualReturn: 0, years: 5 });
    expect(r.finalValue).toBe(2000 + 300 * 60);
    expect(r.interestEarned).toBe(0);
    expect(r.growthPct).toBe(0);
  });

  it("zero years keeps the starting balance", () => {
    const r = calcSavings({ startingBalance: 4500, monthlyContribution: 500, annualReturn: 8, years: 0 });
    expect(r.finalValue).toBe(4500);
    expect(r.totalContributed).toBe(0);
    expect(r.series.length).toBe(1);
  });

  it("negative return can reduce the balance", () => {
    const r = calcSavings({ startingBalance: 10000, monthlyContribution: 0, annualReturn: -10, years: 1 });
    close(r.finalValue, 10000 * Math.pow(1 - 0.1 / 12, 12), 0.01, "negative return");
    expect(r.interestEarned).toBeLessThan(0);
  });
});

describe("cash runway", () => {
  it("cash divided by monthly burn", () => {
    const r = calcRunway({ cashOnHand: 20000, monthlyExpenses: 3500, monthlyIncome: 1500, now: new Date(2027, 0, 1) });
    expect(r.monthlyBurn).toBe(2000);
    expect(r.sustainable).toBe(false);
    expect(r.months).toBe(10);
    expect(r.runwayDate!.getFullYear()).toBe(2027);
    expect(r.runwayDate!.getMonth()).toBe(10);
    expect(r.horizonMonths).toBe(10);
    expect(r.series.length).toBe(11);
    expect(r.series[10].balance).toBe(0);
  });

  it("income covering expenses means unlimited runway", () => {
    const r = calcRunway({ cashOnHand: 20000, monthlyExpenses: 3000, monthlyIncome: 3500, now: new Date(2027, 0, 1) });
    expect(r.sustainable).toBe(true);
    expect(r.monthlyBurn).toBe(0);
    expect(r.monthlySurplus).toBe(500);
    expect(r.months).toBe(Infinity);
    expect(r.runwayDate).toBeNull();
    expect(r.horizonMonths).toBe(12);
    expect(r.series.length).toBe(13);
    expect(r.series[12].balance).toBe(20000 + 500 * 12);
  });

  it("income exactly equal to expenses stays flat", () => {
    const r = calcRunway({ cashOnHand: 5000, monthlyExpenses: 2000, monthlyIncome: 2000 });
    expect(r.sustainable).toBe(true);
    expect(r.monthlySurplus).toBe(0);
    expect(r.series[r.series.length - 1].balance).toBe(5000);
  });

  it("month-end dates roll over to the last valid day", () => {
    const r = calcRunway({ cashOnHand: 1000, monthlyExpenses: 2000, monthlyIncome: 1000, now: new Date(2027, 0, 31) });
    expect(r.months).toBe(1);
    expect(r.runwayDate!.getFullYear()).toBe(2027);
    expect(r.runwayDate!.getMonth()).toBe(1);
    expect(r.runwayDate!.getDate()).toBe(28);
  });

  it("zero cash gives zero months; zero expenses is sustainable", () => {
    const z = calcRunway({ cashOnHand: 0, monthlyExpenses: 2000, monthlyIncome: 500 });
    expect(z.months).toBe(0);
    expect(z.sustainable).toBe(false);
    expect(z.horizonMonths).toBe(1);
    const e = calcRunway({ cashOnHand: 0, monthlyExpenses: 0, monthlyIncome: 0 });
    expect(e.sustainable).toBe(true);
    expect(e.months).toBe(Infinity);
  });
});

describe("formatting helpers", () => {
  it("formatMoney: currencies, locales and custom symbols", () => {
    expect(formatMoney(1234567, { currency: "USD", locale: "en-US" })).toBe("$1,234,567");
    expect(formatMoney(1896.2, { currency: "USD", locale: "en-US", decimals: 2 })).toBe("$1,896.20");
    expect(formatMoney(1234, { currency: "EUR", locale: "de-DE" }).replace(/\u00a0/g, " ")).toBe("1.234 €");
    expect(formatMoney(1234, { currency: "GBP", locale: "en-GB" })).toBe("£1,234");
    expect(formatMoney(1234, { currency: "USD", locale: "en-US", symbol: "US$" })).toBe("US$1,234");
    expect(formatMoney(-50, { currency: "USD", locale: "en-US" })).toBe("-$50");
  });

  it("formatPercent and formatNumber", () => {
    expect(formatPercent(69.43, { decimals: 1 })).toBe("69.4%");
    expect(formatPercent(69.43, { decimals: 0 })).toBe("69%");
    expect(formatNumber(1234.5, { decimals: 1 })).toBe("1,234.5");
  });

  it("compactMoney formats chart axis values", () => {
    expect(compactMoney(950)).toBe("$950");
    expect(compactMoney(12400)).toBe("$12.4k");
    expect(compactMoney(120000)).toBe("$120k");
    expect(compactMoney(2400000)).toBe("$2.4M");
    expect(compactMoney(-1500)).toBe("-$1.5k");
  });
});

/* ================================================================== *
 *  B. New Finboard calculators
 * ================================================================== */

describe("income tax brackets", () => {
  it("single filer: $100,000 wages, 2025 US federal table", () => {
    const r = calcIncomeTax({ annualIncome: 100000, filingStatus: "single" });
    expect(r.standardDeduction).toBe(15750);
    expect(r.deductionUsed).toBe(15750);
    expect(r.taxableIncome).toBe(84250);
    close(r.totalTax, 13449, 1e-9, "total tax");
    close(r.effectiveRate, 13.449, 1e-9, "effective rate");
    expect(r.marginalRate).toBe(22);
    close(r.afterTaxIncome, 86551, 1e-9, "after-tax income");
    close(r.monthlyWithholding, 13449 / 12, 1e-9, "monthly withholding");
    close(r.monthlyAfterTax, 86551 / 12, 1e-9, "monthly after tax");
    expect(r.brackets.length).toBe(3);
    close(r.brackets[2].tax, 7870.5, 1e-9, "22% slice");
  });

  it("married filing jointly: $200,000 wages", () => {
    const r = calcIncomeTax({ annualIncome: 200000, filingStatus: "married_joint" });
    expect(r.taxableIncome).toBe(168500);
    close(r.totalTax, 26898, 1e-9, "total tax");
    expect(r.marginalRate).toBe(22);
    close(r.effectiveRate, 13.449, 1e-9, "effective rate");
  });

  it("head of household: $60,000 wages", () => {
    const r = calcIncomeTax({ annualIncome: 60000, filingStatus: "head_of_household" });
    expect(r.taxableIncome).toBe(36375);
    close(r.totalTax, 4025, 1e-9, "total tax");
    expect(r.marginalRate).toBe(12);
  });

  it("income below the standard deduction is not taxed", () => {
    const r = calcIncomeTax({ annualIncome: 12000, filingStatus: "single" });
    expect(r.taxableIncome).toBe(0);
    expect(r.totalTax).toBe(0);
    expect(r.marginalRate).toBe(0);
    expect(r.effectiveRate).toBe(0);
    expect(r.afterTaxIncome).toBe(12000);
  });

  it("pre-tax deductions reduce taxable income", () => {
    const r = calcIncomeTax({ annualIncome: 100000, filingStatus: "single", preTaxDeductions: 10000 });
    expect(r.taxableIncome).toBe(74250);
    close(r.totalTax, 11249, 1e-9, "total tax");
  });

  it("itemized deductions are used only when larger than the standard deduction", () => {
    const bigger = calcIncomeTax({ annualIncome: 100000, filingStatus: "single", itemizedDeductions: 20000 });
    expect(bigger.deductionUsed).toBe(20000);
    expect(bigger.taxableIncome).toBe(80000);
    close(bigger.totalTax, 12514, 1e-9, "itemized tax");
    const smaller = calcIncomeTax({ annualIncome: 100000, filingStatus: "single", itemizedDeductions: 5000 });
    expect(smaller.deductionUsed).toBe(15750);
  });

  it("accepts a custom bracket table for other countries or years", () => {
    const r = calcIncomeTax({
      annualIncome: 30000,
      standardDeduction: 0,
      brackets: [
        { rate: 10, upTo: 10000 },
        { rate: 20, upTo: Infinity },
      ],
    });
    close(r.totalTax, 5000, 1e-9, "custom bracket tax");
    expect(r.marginalRate).toBe(20);
  });

  it("top bracket: $700,000 single crosses into 37%", () => {
    const r = calcIncomeTax({ annualIncome: 700000, filingStatus: "single" });
    expect(r.taxableIncome).toBe(684250);
    close(r.totalTax, 210192.75, 1e-6, "top-bracket tax");
    expect(r.marginalRate).toBe(37);
  });
});

describe("VAT / sales tax", () => {
  it("adds tax to a net price", () => {
    const r = calcVat({ amount: 1000, rate: 20, mode: "add" });
    expect(r.net).toBe(1000);
    close(r.tax, 200, 1e-9, "tax");
    close(r.gross, 1200, 1e-9, "gross");
    close(r.taxShareOfGross, 16.6666667, 1e-6, "share of gross");
  });

  it("removes tax from a gross price", () => {
    const r = calcVat({ amount: 1200, rate: 20, mode: "remove" });
    close(r.net, 1000, 1e-9, "net");
    close(r.tax, 200, 1e-9, "tax");
    expect(r.gross).toBe(1200);
  });

  it("zero rate leaves the amount unchanged", () => {
    const r = calcVat({ amount: 500, rate: 0 });
    expect(r.tax).toBe(0);
    expect(r.gross).toBe(500);
    expect(r.taxShareOfGross).toBe(0);
  });

  it("clamps negative amounts and rates above 100%", () => {
    const r = calcVat({ amount: -50, rate: 150 });
    expect(r.amount).toBe(0);
    expect(r.rate).toBe(100);
    expect(r.gross).toBe(0);
  });
});

describe("retirement projection", () => {
  const baseInput = {
    currentAge: 30,
    retirementAge: 65,
    currentSavings: 20000,
    monthlyContribution: 500,
    annualReturn: 6,
    inflationRate: 2.5,
    annualIncome: 80000,
  };

  it("projects the nest egg with monthly compounding", () => {
    const r = calcRetirement(baseInput);
    const i = 0.06 / 12;
    const growth = Math.pow(1 + i, 420);
    const expected = 20000 * growth + 500 * ((growth - 1) / i);
    expect(r.yearsToRetirement).toBe(35);
    close(r.projectedNestEgg, expected, 1e-4, "projected nest egg");
    close(r.projectedNestEgg, 874826.18, 1, "known value");
    expect(r.totalContributions).toBe(20000 + 500 * 420);
    close(r.investmentGrowth, r.projectedNestEgg - r.totalContributions, 1e-6, "growth");
    expect(r.series.length).toBe(36);
    expect(r.series[35].age).toBe(65);
    close(r.series[35].balance, r.projectedNestEgg, 1e-6, "series ends at nest egg");
  });

  it("deflates the nest egg to today's money and applies the 4% rule", () => {
    const r = calcRetirement(baseInput);
    close(r.inflationAdjustedValue, r.projectedNestEgg / Math.pow(1.025, 35), 1e-6, "real value");
    close(r.annualWithdrawal, r.projectedNestEgg * 0.04, 1e-6, "annual withdrawal");
    close(r.monthlyWithdrawal, r.annualWithdrawal / 12, 1e-6, "monthly withdrawal");
    close(r.replacementRatePct, (r.annualWithdrawal / 80000) * 100, 1e-6, "replacement rate");
    close(r.series[35].realBalance, r.inflationAdjustedValue, 1e-6, "real series end");
  });

  it("already at retirement age keeps current savings", () => {
    const r = calcRetirement({ ...baseInput, currentAge: 65, retirementAge: 65 });
    expect(r.yearsToRetirement).toBe(0);
    expect(r.projectedNestEgg).toBe(20000);
    expect(r.investmentGrowth).toBe(0);
    expect(r.series.length).toBe(1);
  });

  it("retirement age before current age is treated as zero years", () => {
    const r = calcRetirement({ ...baseInput, currentAge: 50, retirementAge: 40 });
    expect(r.yearsToRetirement).toBe(0);
    expect(r.projectedNestEgg).toBe(20000);
  });
});

describe("invoice & quote", () => {
  it("computes subtotal, discount, tax, deposit and balance", () => {
    const r = calcInvoice({
      items: [
        { description: "Brand identity", quantity: 2, unitPrice: 1500 },
        { description: "Design system workshop", quantity: 10, unitPrice: 85 },
      ],
      discountPct: 10,
      taxRate: 8,
      depositPct: 50,
    });
    expect(r.itemCount).toBe(2);
    close(r.subtotal, 3850, 1e-9, "subtotal");
    close(r.discount, 385, 1e-9, "discount");
    close(r.discountedSubtotal, 3465, 1e-9, "discounted subtotal");
    close(r.tax, 277.2, 1e-9, "tax");
    close(r.total, 3742.2, 1e-9, "total");
    close(r.depositDue, 1871.1, 1e-9, "deposit");
    close(r.balanceDue, 1871.1, 1e-9, "balance");
    close(r.lines[1].amount, 850, 1e-9, "line amount");
  });

  it("empty invoice returns zeros", () => {
    const r = calcInvoice({});
    expect(r.itemCount).toBe(0);
    expect(r.subtotal).toBe(0);
    expect(r.total).toBe(0);
    expect(r.balanceDue).toBe(0);
  });

  it("negative quantities are clamped and percentages capped", () => {
    const r = calcInvoice({
      items: [{ description: "Retainer", quantity: -3, unitPrice: 500 }],
      discountPct: 150,
      taxRate: 200,
      depositPct: -10,
    });
    expect(r.lines[0].quantity).toBe(0);
    expect(r.subtotal).toBe(0);
    expect(r.discountPct).toBe(100);
    expect(r.taxRate).toBe(100);
    expect(r.depositPct).toBe(0);
    expect(r.total).toBe(0);
  });

  it("a full deposit leaves zero balance due", () => {
    const r = calcInvoice({ items: [{ description: "Sprint", quantity: 1, unitPrice: 4000 }], taxRate: 0, depositPct: 100 });
    expect(r.total).toBe(4000);
    expect(r.depositDue).toBe(4000);
    expect(r.balanceDue).toBe(0);
  });
});

describe("currency converter", () => {
  const rates = { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 156, KRW: 1380 };

  it("converts through the USD base rate", () => {
    const r = calcCurrency({ amount: 1000, from: "USD", to: "EUR", rates });
    expect(r.valid).toBe(true);
    close(r.rate, 0.92, 1e-12, "rate");
    close(r.converted, 920, 1e-9, "converted");
    close(r.inverseRate, 1 / 0.92, 1e-12, "inverse rate");
    expect(r.fee).toBe(0);
  });

  it("cross-rates non-USD pairs", () => {
    const eurToKrw = calcCurrency({ amount: 100, from: "EUR", to: "KRW", rates });
    close(eurToKrw.converted, (100 / 0.92) * 1380, 1e-6, "EUR to KRW");
    const krwToUsd = calcCurrency({ amount: 1380000, from: "KRW", to: "USD", rates });
    close(krwToUsd.converted, 1000, 1e-6, "KRW to USD");
  });

  it("applies a conversion fee to the effective rate", () => {
    const r = calcCurrency({ amount: 1000, from: "USD", to: "EUR", rates, feePct: 2 });
    close(r.fee, 20, 1e-9, "fee");
    close(r.convertedAfterFee, 980 * 0.92, 1e-9, "after fee");
    close(r.effectiveRate, 0.9016, 1e-9, "effective rate");
  });

  it("reports invalid when a currency is unknown; same currency is 1:1", () => {
    const bad = calcCurrency({ amount: 100, from: "USD", to: "XYZ", rates });
    expect(bad.valid).toBe(false);
    expect(bad.converted).toBe(0);
    const same = calcCurrency({ amount: 250, from: "USD", to: "USD", rates });
    expect(same.rate).toBe(1);
    close(same.converted, 250, 1e-9, "same currency");
  });
});

describe("compound interest", () => {
  it("monthly compounding matches (1 + r/12)^n", () => {
    const r = calcCompound({ principal: 10000, annualRate: 5, years: 10, compounding: "monthly" });
    const expected = 10000 * Math.pow(1 + 0.05 / 12, 120);
    close(r.finalValue, expected, 1e-6, "final value");
    close(r.finalValue, 16470.09, 0.01, "known value");
    close(r.totalInterest, r.finalValue - 10000, 1e-6, "total interest");
    close(r.apy, (Math.pow(1 + 0.05 / 12, 12) - 1) * 100, 1e-9, "APY");
    close(r.doublingYears!, 14.4, 1e-9, "rule of 72");
    expect(r.series.length).toBe(121);
  });

  it("quarterly, annual and daily frequencies post the right growth", () => {
    const quarterly = calcCompound({ principal: 10000, annualRate: 5, years: 10, compounding: "quarterly" });
    close(quarterly.finalValue, 10000 * Math.pow(1 + 0.05 / 4, 40), 1e-6, "quarterly");
    const annually = calcCompound({ principal: 10000, annualRate: 5, years: 10, compounding: "annually" });
    close(annually.finalValue, 10000 * Math.pow(1.05, 10), 1e-6, "annually");
    const daily = calcCompound({ principal: 10000, annualRate: 5, years: 10, compounding: "daily" });
    close(daily.finalValue, 10000 * Math.pow(1 + 0.05 / 365, 3650), 1, "daily");
    expect(daily.apy).toBeGreaterThan(quarterly.apy);
    expect(quarterly.apy).toBeGreaterThan(annually.apy);
  });

  it("monthly contributions are added at the end of each month", () => {
    const r = calcCompound({ principal: 1000, annualRate: 5, years: 5, compounding: "monthly", monthlyContribution: 200 });
    const f = 1 + 0.05 / 12;
    const expected = 1000 * Math.pow(f, 60) + 200 * ((Math.pow(f, 60) - 1) / (f - 1));
    close(r.finalValue, expected, 1e-6, "with contributions");
    expect(r.totalContributions).toBe(12000);
    expect(r.totalInvested).toBe(13000);
    close(r.totalInterest, r.finalValue - 13000, 1e-6, "interest");
  });

  it("zero rate returns principal plus contributions; zero years returns principal", () => {
    const zero = calcCompound({ principal: 5000, annualRate: 0, years: 4, monthlyContribution: 100 });
    expect(zero.finalValue).toBe(5000 + 4800);
    expect(zero.totalInterest).toBe(0);
    expect(zero.doublingYears).toBeNull();
    const noYears = calcCompound({ principal: 5000, annualRate: 7, years: 0 });
    expect(noYears.finalValue).toBe(5000);
    expect(noYears.series.length).toBe(1);
  });
});
