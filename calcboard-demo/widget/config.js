/*!
 * FinCalc — Financial Calculator Widget Pack v1.0
 * config.js — single-file configuration
 *
 * Edit the values below to rebrand the pack, change the currency, pick a
 * default theme, hide calculators you do not need, or set your own defaults.
 * Every option is optional; missing values fall back to the defaults shown.
 *
 * Quick tips
 *  - Want euros?      currency: "EUR", locale: "de-DE"   (symbol auto: €)
 *  - Want pounds?     currency: "GBP", locale: "en-GB"   (symbol auto: £)
 *  - Want rupees?     currency: "INR", locale: "en-IN"   (symbol auto: ₹)
 *  - Custom symbol?   currencySymbol: "₩" (overrides the Intl symbol)
 *  - Dark by default? theme: "dark"  ("auto" follows the visitor's OS)
 */
window.FINCALC_CONFIG = {
  /* ---------- Branding ---------- */
  brandName: 'FinCalc',
  tagline: 'Financial Calculator Pack',
  /* Set showBrand to false to hide the sidebar brand + footer credit. */
  showBrand: true,
  /* Accent color used for buttons, highlights and charts (any CSS color). */
  accent: '#2563eb',

  /* ---------- Currency & locale ---------- */
  /* ISO 4217 code. Number formatting follows `locale`. */
  currency: 'USD',
  locale: 'en-US',
  /* Leave empty to let Intl choose the symbol (e.g. $, €, £, ₹).
     Set a string such as "US$" only when you need an explicit override. */
  currencySymbol: '',

  /* ---------- Appearance ---------- */
  /* "light" | "dark" | "auto" (auto follows prefers-color-scheme). */
  theme: 'auto',
  /* Show the sun/moon toggle in the top bar (hidden in embed mode). */
  showThemeToggle: true,

  /* ---------- Behavior ---------- */
  /* Calculator opened on load: "salary" | "freelance" | "loan" | "savings" */
  defaultCalc: 'salary',
  /* Show the small legal / tax disclaimer at the bottom of the page. */
  showDisclaimer: true,
  /* Toggle individual calculators on or off. */
  calculators: {
    salary: true,
    freelance: true,
    loan: true,
    savings: true
  },

  /* ---------- Default input values ---------- */
  /* These pre-fill the forms (and are restored by the Reset button). */
  defaults: {
    salary: {
      annualSalary: 75000,
      bonus: 5000,
      retirementPct: 6,
      taxRate: 18,
      socialRate: 7.65,
      payFrequency: 'monthly'
    },
    freelance: {
      monthlyIncome: 8000,
      expensePct: 15,
      fixedExpenses: 300,
      taxRate: 25,
      bufferRate: 10
    },
    loan: {
      amount: 320000,
      annualRate: 6.5,
      years: 30,
      extraMonthly: 0
    },
    savings: {
      startingBalance: 10000,
      monthlyContribution: 600,
      annualReturn: 7,
      years: 10
    },
    runway: {
      cashOnHand: 25000,
      monthlyExpenses: 4200,
      monthlyIncome: 1500
    }
  }
};
