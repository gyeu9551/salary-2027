/*!
 * FinCalc — Financial Calculator Widget Pack v1.0
 * assets/js/calculators.js
 *
 * Pure, dependency-free calculation engine. Every function is deterministic
 * and has no DOM dependency, so the same code runs in the browser and in
 * Node.js (see tests/calculators.test.js).
 *
 * UMD wrapper: exposes window.FinCalc in the browser and module.exports in Node.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FinCalc = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  Helpers
   * ------------------------------------------------------------------ */

  function toNumber(value, fallback) {
    var n = Number(value);
    return isFinite(n) ? n : (fallback === undefined ? 0 : fallback);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function nonNegative(value) {
    return Math.max(0, toNumber(value, 0));
  }

  function pct(value) {
    return clamp(toNumber(value, 0), 0, 100);
  }

  /** Pay periods per year for each supported pay frequency. */
  var PAY_PERIODS = {
    annual: 1,
    monthly: 12,
    semimonthly: 24,
    biweekly: 26,
    weekly: 52
  };

  /* ------------------------------------------------------------------ *
   *  1) Salary / Take-Home Pay Calculator
   * ------------------------------------------------------------------ *
   *  Gross annual salary + bonus
   *    - pre-tax retirement contribution  = gross * retirementPct
   *    - taxable income                   = gross - retirement
   *    - income tax                       = taxable income * taxRate
   *    - social contributions             = gross * socialRate
   *    - net annual                       = gross - retirement - incomeTax - social
   *
   *  Rates are user-supplied effective rates. No country-specific tax tables
   *  are bundled, so the calculator works in any currency and jurisdiction.
   */
  function calcSalary(input) {
    input = input || {};
    var salary = nonNegative(input.annualSalary);
    var bonus = nonNegative(input.bonus);
    var retirementRate = pct(input.retirementPct);
    var taxRate = pct(input.taxRate);
    var socialRate = pct(input.socialRate);
    var frequency = PAY_PERIODS[input.payFrequency] !== undefined ? input.payFrequency : 'monthly';
    var periods = PAY_PERIODS[frequency];

    var grossAnnual = salary + bonus;
    var retirement = grossAnnual * retirementRate / 100;
    var taxableIncome = Math.max(0, grossAnnual - retirement);
    var incomeTax = taxableIncome * taxRate / 100;
    var social = grossAnnual * socialRate / 100;
    var netAnnual = Math.max(0, grossAnnual - retirement - incomeTax - social);
    var totalDeductions = grossAnnual - netAnnual;
    var netMonthly = netAnnual / 12;
    var netPerPaycheck = netAnnual / periods;

    var share = function (amount) {
      return grossAnnual > 0 ? (amount / grossAnnual) * 100 : 0;
    };

    return {
      grossAnnual: grossAnnual,
      retirement: retirement,
      taxableIncome: taxableIncome,
      incomeTax: incomeTax,
      social: social,
      netAnnual: netAnnual,
      netMonthly: netMonthly,
      netPerPaycheck: netPerPaycheck,
      totalDeductions: totalDeductions,
      periodsPerYear: periods,
      payFrequency: frequency,
      takeHomePct: share(netAnnual),
      breakdown: {
        net: share(netAnnual),
        retirement: share(retirement),
        tax: share(incomeTax),
        social: share(social)
      }
    };
  }

  /* ------------------------------------------------------------------ *
   *  2) Freelance Tax Set-Aside Calculator
   * ------------------------------------------------------------------ *
   *  Monthly freelance income
   *    - business expenses        = income * expensePct + fixedExpenses (capped at income)
   *    - net business income      = income - expenses
   *    - tax set-aside            = net income * taxRate
   *    - safety buffer            = net income * bufferRate
   *    - take-home                = net income - tax - buffer
   *
   *  Also returns the per-$1,000 set-aside rate and a quarterly tax reserve.
   */
  function calcFreelance(input) {
    input = input || {};
    var income = nonNegative(input.monthlyIncome);
    var expensePct = pct(input.expensePct);
    var fixedExpenses = nonNegative(input.fixedExpenses);
    var taxRate = pct(input.taxRate);
    var bufferRate = pct(input.bufferRate);

    var expenses = Math.min(income, income * expensePct / 100 + fixedExpenses);
    var netIncome = Math.max(0, income - expenses);
    var tax = netIncome * taxRate / 100;
    var buffer = netIncome * bufferRate / 100;
    var takeHome = Math.max(0, netIncome - tax - buffer);
    var setAside = tax + buffer;

    var shareOfIncome = function (amount) {
      return income > 0 ? (amount / income) * 100 : 0;
    };

    return {
      monthlyIncome: income,
      expenses: expenses,
      netIncome: netIncome,
      tax: tax,
      buffer: buffer,
      setAside: setAside,
      takeHome: takeHome,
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
        expenses: shareOfIncome(expenses)
      }
    };
  }

  /* ------------------------------------------------------------------ *
   *  3) Loan / Mortgage Amortization Calculator
   * ------------------------------------------------------------------ *
   *  Standard fixed-rate monthly payment:
   *    M = P * r * (1 + r)^n / ((1 + r)^n - 1)
   *  where r = annual rate / 12 / 100 and n = years * 12.
   *
   *  Optional extra monthly principal payments are simulated month by month
   *  so that payoff time, total interest and the yearly schedule are exact.
   */
  function runAmortization(principal, monthlyRate, termMonths, payment, extraMonthly) {
    var balance = principal;
    var totalInterest = 0;
    var totalPaid = 0;
    var month = 0;
    var schedule = [];
    var series = [{ month: 0, balance: balance }];
    var yearRow = { payment: 0, principal: 0, interest: 0 };

    while (balance > 0.005 && month < termMonths) {
      month += 1;
      var interest = balance * monthlyRate;
      var principalPart = payment - interest;
      if (principalPart < 0) principalPart = 0;
      var extraPart = extraMonthly;

      if (principalPart + extraPart >= balance) {
        principalPart = Math.min(balance, principalPart);
        extraPart = Math.max(0, balance - principalPart);
      }

      var principalPaid = principalPart + extraPart;
      var paid = interest + principalPaid;

      balance -= principalPaid;
      if (balance < 0.005) balance = 0;

      totalInterest += interest;
      totalPaid += paid;

      yearRow.payment += paid;
      yearRow.principal += principalPaid;
      yearRow.interest += interest;

      series.push({ month: month, balance: balance });

      if (month % 12 === 0 || balance === 0) {
        schedule.push({
          year: Math.ceil(month / 12),
          payment: yearRow.payment,
          principal: yearRow.principal,
          interest: yearRow.interest,
          balance: balance
        });
        yearRow = { payment: 0, principal: 0, interest: 0 };
      }
    }

    return {
      month: month,
      balance: balance,
      totalInterest: totalInterest,
      totalPaid: totalPaid,
      schedule: schedule,
      series: series
    };
  }

  function calcLoan(input) {
    input = input || {};
    var principal = nonNegative(input.amount);
    var annualRate = clamp(toNumber(input.annualRate, 0), 0, 100);
    var years = clamp(toNumber(input.years, 0), 0, 60);
    var extraMonthly = nonNegative(input.extraMonthly);
    var termMonths = Math.round(years * 12);
    var monthlyRate = annualRate / 100 / 12;

    var empty = {
      principal: principal,
      annualRate: annualRate,
      termMonths: termMonths,
      monthlyPayment: 0,
      extraMonthly: extraMonthly,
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
      series: [{ month: 0, balance: principal }]
    };

    if (principal <= 0 || termMonths <= 0) return empty;

    var payment;
    if (monthlyRate === 0) {
      payment = principal / termMonths;
    } else {
      var factor = Math.pow(1 + monthlyRate, termMonths);
      payment = principal * monthlyRate * factor / (factor - 1);
    }

    var result = runAmortization(principal, monthlyRate, termMonths, payment, extraMonthly);
    var baseline = extraMonthly > 0
      ? runAmortization(principal, monthlyRate, termMonths, payment, 0)
      : result;

    var interestSaved = Math.max(0, baseline.totalInterest - result.totalInterest);
    var monthsSaved = Math.max(0, termMonths - result.month);

    return {
      principal: principal,
      annualRate: annualRate,
      termMonths: termMonths,
      monthlyPayment: payment,
      extraMonthly: extraMonthly,
      monthlyOutOfPocket: payment + extraMonthly,
      payoffMonths: result.month,
      payoffYears: Math.floor(result.month / 12),
      payoffRemainderMonths: result.month % 12,
      totalInterest: result.totalInterest,
      totalPaid: result.totalPaid,
      interestSaved: interestSaved,
      monthsSaved: monthsSaved,
      interestPct: result.totalPaid > 0 ? (result.totalInterest / result.totalPaid) * 100 : 0,
      principalPct: result.totalPaid > 0 ? (principal / result.totalPaid) * 100 : 0,
      schedule: result.schedule,
      series: result.series
    };
  }

  /* ------------------------------------------------------------------ *
   *  4a) Savings Growth Calculator
   * ------------------------------------------------------------------ *
   *  Future value of a starting balance plus monthly contributions,
   *  compounded monthly (contributions at the end of each month):
   *    FV = P(1+r)^n + PMT * ((1+r)^n - 1) / r
   *  with r = annual return / 12 / 100 and n = years * 12.
   */
  function calcSavings(input) {
    input = input || {};
    var startingBalance = nonNegative(input.startingBalance);
    var monthlyContribution = nonNegative(input.monthlyContribution);
    var annualReturn = clamp(toNumber(input.annualReturn, 0), -50, 100);
    var years = clamp(toNumber(input.years, 0), 0, 60);
    var months = Math.round(years * 12);
    var monthlyRate = annualReturn / 100 / 12;

    var series = [{ month: 0, balance: startingBalance }];
    var balance = startingBalance;
    for (var m = 1; m <= months; m++) {
      balance = balance * (1 + monthlyRate) + monthlyContribution;
      series.push({ month: m, balance: balance });
    }

    var totalContributed = monthlyContribution * months;
    var totalInvested = startingBalance + totalContributed;
    var interestEarned = balance - totalInvested;
    var growthPct = totalInvested > 0 ? (interestEarned / totalInvested) * 100 : 0;

    return {
      startingBalance: startingBalance,
      monthlyContribution: monthlyContribution,
      annualReturn: annualReturn,
      years: years,
      months: months,
      finalValue: balance,
      totalContributed: totalContributed,
      totalInvested: totalInvested,
      interestEarned: interestEarned,
      growthPct: growthPct,
      series: series
    };
  }

  /* ------------------------------------------------------------------ *
   *  4b) Cash Runway Calculator
   * ------------------------------------------------------------------ *
   *  Monthly burn = monthly expenses - monthly income
   *  Runway (months) = cash on hand / monthly burn
   *  If income >= expenses the runway is unlimited (cash-flow positive).
   */
  function addFractionalMonths(date, months) {
    var whole = Math.floor(months);
    var fraction = months - whole;
    var day = date.getDate();
    var out = new Date(date.getTime());
    out.setDate(1);
    out.setMonth(out.getMonth() + whole);
    var lastDay = new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate();
    out.setDate(Math.min(day, lastDay) + Math.round(fraction * 30));
    return out;
  }

  function calcRunway(input) {
    input = input || {};
    var cash = nonNegative(input.cashOnHand);
    var expenses = nonNegative(input.monthlyExpenses);
    var income = nonNegative(input.monthlyIncome);
    var now = input.now ? new Date(input.now) : new Date();
    if (isNaN(now.getTime())) now = new Date();

    var monthlyBurn = Math.max(0, expenses - income);
    var monthlySurplus = Math.max(0, income - expenses);
    var sustainable = monthlyBurn <= 0;
    var months = sustainable ? Infinity : (cash > 0 ? cash / monthlyBurn : 0);
    var runwayDate = (sustainable || !isFinite(months)) ? null : addFractionalMonths(now, months);

    var horizon;
    if (sustainable) {
      horizon = 12;
    } else if (months <= 0) {
      horizon = 1;
    } else {
      horizon = Math.min(60, Math.max(6, Math.ceil(months)));
    }

    var series = [];
    var balance = cash;
    var m = 0;
    series.push({ month: 0, balance: cash });
    while (m < horizon && m < 600) {
      m += 1;
      balance = balance - monthlyBurn + (sustainable ? monthlySurplus : 0);
      if (!sustainable && balance < 0) balance = 0;
      series.push({ month: m, balance: balance });
      if (!sustainable && balance === 0) break;
    }

    return {
      cashOnHand: cash,
      monthlyExpenses: expenses,
      monthlyIncome: income,
      monthlyBurn: monthlyBurn,
      monthlySurplus: monthlySurplus,
      sustainable: sustainable,
      months: months,
      runwayDate: runwayDate,
      horizonMonths: horizon,
      series: series
    };
  }

  /* ------------------------------------------------------------------ *
   *  Formatting helpers (Intl based, locale + currency aware)
   * ------------------------------------------------------------------ */

  function formatMoney(value, options) {
    options = options || {};
    var locale = options.locale || 'en-US';
    var currency = options.currency || 'USD';
    var symbol = options.symbol || '';
    var decimals = options.decimals === undefined ? 0 : options.decimals;
    var n = isFinite(Number(value)) ? Number(value) : 0;
    var abs = Math.abs(n);

    try {
      if (symbol) {
        var plain = new Intl.NumberFormat(locale, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals
        }).format(abs);
        return (n < 0 ? '-' : '') + symbol + plain;
      }
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(n);
    } catch (err) {
      return (n < 0 ? '-' : '') + '$' + abs.toFixed(decimals);
    }
  }

  function formatNumber(value, options) {
    options = options || {};
    var locale = options.locale || 'en-US';
    var decimals = options.decimals === undefined ? 0 : options.decimals;
    var n = isFinite(Number(value)) ? Number(value) : 0;
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(n);
  }

  function formatPercent(value, options) {
    options = options || {};
    var locale = options.locale || 'en-US';
    var decimals = options.decimals === undefined ? 1 : options.decimals;
    var n = isFinite(Number(value)) ? Number(value) : 0;
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(n) + '%';
  }

  return {
    PAY_PERIODS: PAY_PERIODS,
    calcSalary: calcSalary,
    calcFreelance: calcFreelance,
    calcLoan: calcLoan,
    calcSavings: calcSavings,
    calcRunway: calcRunway,
    formatMoney: formatMoney,
    formatNumber: formatNumber,
    formatPercent: formatPercent
  };
});
