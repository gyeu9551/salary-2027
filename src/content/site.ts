/*!
 * Finboard — Site content
 * src/content/site.ts
 *
 * Editorial copy for the marketing pages. One file so it is easy to rewrite
 * for another brand or language. All people, businesses and figures are
 * fictional sample data.
 */

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  /** Topic tags used by the Journal search / filter. */
  tags: string[];
  date: string;
  readingTime: string;
  author: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
  keyTakeaways: string[];
  relatedCalculator: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "take-home-pay-mistakes",
    title: "Your take-home pay is smaller than your salary. Here is exactly why.",
    excerpt:
      "Gross pay, pre-tax retirement, income tax, social contributions — a paycheck shrinks in four predictable places. Learn to read each line before you sign an offer.",
    category: "Income",
    tags: ["paycheck", "salary", "tax", "retirement"],
    date: "2026-12-18",
    readingTime: "5 min read",
    author: "Nora Alvarez",
    intro:
      "An offer letter leads with the gross number. Your bank account sees a different figure. The gap is not a mistake — it is four separate deductions, each with its own rule. Once you can name them, you can compare offers properly and plan around what actually arrives.",
    sections: [
      {
        heading: "1. Pre-tax retirement comes off first",
        paragraphs: [
          "If you contribute 6% of gross to a workplace retirement plan, that 6% leaves before income tax is calculated. This is the rare deduction that is fully yours: the money is still working for you, just somewhere else.",
          "Because it reduces taxable income, a 6% contribution lowers your tax bill slightly as well. In the Take-Home Pay calculator, retirement is subtracted from gross before the income tax rate is applied — exactly how payroll handles a traditional 401(k).",
        ],
      },
      {
        heading: "2. Income tax is charged on what is left",
        paragraphs: [
          "Income tax applies to gross minus pre-tax retirement. If your effective rate is 22%, that is 22% of the taxable slice, not of your headline salary. The bracket calculator shows how that effective rate arises from progressive slices.",
          "Bonuses usually land in the same calculation, so a $10,000 signing bonus does not arrive as $10,000.",
        ],
      },
      {
        heading: "3. Social and payroll contributions come off gross",
        paragraphs: [
          "Social security, Medicare and similar payroll contributions are typically charged on gross pay, not on the reduced taxable income. That is why they are a separate line in the calculator rather than being folded into the tax rate.",
        ],
      },
      {
        heading: "4. Pay frequency changes the cheque, not the year",
        paragraphs: [
          "Bi-weekly pay gives 26 cheques a year; semi-monthly gives 24. The annual total is identical, but each bi-weekly cheque is roughly 7% smaller. When you budget month by month, remember that two months a year contain three bi-weekly paydays.",
        ],
      },
    ],
    keyTakeaways: [
      "Retirement contributions reduce taxable income — tax is applied after they come off.",
      "Effective tax rate, not marginal rate, is the right number for a paycheck.",
      "26 bi-weekly cheques ≈ 24 semi-monthly cheques over a year, but each one is smaller.",
    ],
    relatedCalculator: "take-home-pay",
  },
  {
    slug: "emergency-fund-runway",
    title: "Runway is the number freelancers should know first",
    excerpt:
      "Cash on hand divided by monthly burn tells you how many months of freedom you have. A simple routine to keep that number visible — and safe.",
    category: "Planning",
    tags: ["runway", "freelance", "cash-flow"],
    date: "2026-12-09",
    readingTime: "4 min read",
    author: "Nora Alvarez",
    intro:
      "Revenue is noisy. What you can control is how long your cash lasts if the next invoice is late. That number — runway — is the single most useful figure in a freelance business, and it takes two inputs to calculate.",
    sections: [
      {
        heading: "The formula is deliberately simple",
        paragraphs: [
          "Runway (months) = cash on hand ÷ (monthly expenses − monthly income). If income covers expenses, you are cash-flow positive and runway is effectively unlimited; the chart in the calculator then shows how your balance grows over 12 months.",
          "Use business expenses only if you keep separate accounts, or total personal expenses if you are a solo operator. The point is consistency, not precision.",
        ],
      },
      {
        heading: "What is a healthy runway?",
        paragraphs: [
          "A common guideline is three to six months of expenses, and six to twelve if your income is seasonal or concentrated in a few clients. If your runway drops below your comfort line, the response is one of three levers: cut expenses, raise cash, or collect invoices faster.",
        ],
      },
      {
        heading: "Keep it on the board",
        paragraphs: [
          "In Finboard you save the runway scenario once and the board keeps showing the result. Re-enter cash and expenses at the start of each month — two fields, ten seconds — and compare against last month's scenario to see which way the line is moving.",
        ],
      },
      {
        heading: "The date, not just the number",
        paragraphs: [
          "Months are abstract; a date is not. The calculator converts fractional months into the month your cash would run out, so a 4.4-month runway becomes 'around May 2027'. A date is much harder to ignore.",
        ],
      },
    ],
    keyTakeaways: [
      "Runway = cash ÷ monthly burn, where burn is expenses minus income.",
      "3–6 months is the common floor; 6–12 months for irregular income.",
      "A runway date ('runs out in May') motivates action better than a decimal.",
    ],
    relatedCalculator: "savings-runway",
  },
  {
    slug: "freelance-tax-quarters",
    title: "A quarterly rhythm for setting aside freelance tax",
    excerpt:
      "Setting aside a percentage of every invoice beats a scramble in April. Here is how to pick the rate, run the quarterly reserve, and keep a buffer for slow months.",
    category: "Tax",
    tags: ["freelance", "tax", "quarterly"],
    date: "2026-11-27",
    readingTime: "5 min read",
    author: "Nora Alvarez",
    intro:
      "The hardest part of freelance tax is not the rate — it is that nobody withholds it for you. The fix is a rhythm: a fixed percentage set aside the day each invoice is paid, and a quarterly check that the reserve still matches your estimate.",
    sections: [
      {
        heading: "Start from net business income",
        paragraphs: [
          "Tax is charged on revenue minus business expenses, not on the money that hits your account. In the Freelance Tax calculator, variable expenses (materials, payment fees) are a percentage of revenue and fixed expenses (software, coworking) are a flat monthly amount.",
          "The result is your net business income — the base for both the tax reserve and the buffer.",
        ],
      },
      {
        heading: "Pick a rate and a buffer",
        paragraphs: [
          "A common starting point is 25–30% for tax plus 5–10% as a buffer for slow months and late payers. If your jurisdiction requires estimated quarterly payments, the calculator shows the three-month reserve directly.",
          "Write both numbers down and treat them as a rule: the day an invoice is paid, that percentage moves to a separate savings account.",
        ],
      },
      {
        heading: "Review once a quarter",
        paragraphs: [
          "At the end of each quarter, compare the reserve to three months of tax from the calculator. If your income changed a lot, update the rate. Ten minutes every three months is the entire system.",
        ],
      },
      {
        heading: "Make the reserve earn interest",
        paragraphs: [
          "Keep the reserve in a savings account rather than your checking account — it is less tempting to spend and earns something while it waits. The Compound Interest calculator shows what a steady balance can add over a year.",
        ],
      },
    ],
    keyTakeaways: [
      "Tax is on net business income: revenue minus expenses.",
      "25–30% tax + 5–10% buffer is a common starting split.",
      "Move the set-aside on invoice day and review the rate quarterly.",
    ],
    relatedCalculator: "freelance-tax",
  },
  {
    slug: "extra-loan-payments",
    title: "One extra payment: how amortization actually bends",
    excerpt:
      "An extra $200 a month on a $300,000 mortgage pays it off 83 months early and saves more than $103,000 in interest. Here is why a small top-up moves a 30-year loan so far.",
    category: "Borrowing",
    tags: ["loan", "mortgage", "amortization", "interest"],
    date: "2026-12-27",
    readingTime: "6 min read",
    author: "Nora Alvarez",
    intro:
      "A mortgage payment looks fixed: the same amount leaves your account every month for 30 years. But inside that payment, interest and principal are on a see-saw — and an extra payment tips it early, when the interest share is at its highest.",
    sections: [
      {
        heading: "Interest is charged on the balance, not the calendar",
        paragraphs: [
          "Each month the lender charges interest on whatever balance is left. On a $300,000 loan at 6.5% for 30 years, the first payment of $1,896.20 is about $1,625 of interest and only $271 of principal. Every dollar paid ahead of schedule removes a dollar that would have been charged interest for the rest of the term.",
          "That is why extra payments made in the first years are worth more than the same amount added near the end. The Loan & Mortgage calculator runs the schedule month by month so you can see the balance curve steepen as soon as the extra payment starts.",
        ],
      },
      {
        heading: "What $200 a month actually does",
        paragraphs: [
          "At the same 6.5% rate, adding $200 to the monthly payment shortens the loan from 360 months to 277 — 23 years and 1 month instead of 30. Total interest falls from $382,633 to $279,185, a saving of $103,449.",
          "Raise the extra to $500 and the loan closes in 210 months (17 years 6 months): $179,759 of interest never gets paid. The payment itself does not change — only the small top-up does.",
        ],
      },
      {
        heading: "The same trick on a shorter loan",
        paragraphs: [
          "Shorter terms have less interest to save. A $250,000 loan at 7% over 15 years costs $2,247.07 a month; adding $100 a month finishes it 13 months early and saves about $12,598. Smaller in absolute terms, but still a guaranteed return equal to the interest rate — which is why extra payments are often compared with bond returns.",
        ],
      },
      {
        heading: "Keep the schedule on your board",
        paragraphs: [
          "Save the scenario with and without the extra payment, then compare the two on the dashboard: the delta row shows the change in total interest and the payoff time at a glance. Export the yearly schedule as CSV, or print it to keep beside your budget.",
        ],
      },
    ],
    keyTakeaways: [
      "Interest is charged on the remaining balance, so early extra payments save the most.",
      "$200 extra on a $300,000 30-year loan at 6.5% saves $103,449 and 83 months.",
      "Extra payments are a guaranteed return equal to the loan's interest rate.",
    ],
    relatedCalculator: "loan-mortgage",
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

/* ------------------------------------------------------------------ */

export interface Solution {
  slug: "personal" | "freelancers" | "businesses";
  name: string;
  headline: string;
  summary: string;
  calculators: string[];
  outcomes: { title: string; body: string }[];
  scenarioSlug: string;
}

export const SOLUTIONS: Solution[] = [
  {
    slug: "personal",
    name: "Personal",
    headline: "Make the big personal numbers visible — and keep them on one board.",
    summary:
      "For salaried professionals planning a move: compare offers, check a mortgage, and see whether retirement still works after both.",
    calculators: ["take-home-pay", "income-tax-brackets", "loan-mortgage", "savings-runway", "retirement-projection", "compound-interest"],
    outcomes: [
      {
        title: "Compare two offers properly",
        body: "Save each offer as a scenario using the take-home calculator. The board shows net annual pay side by side, not just the headline salary.",
      },
      {
        title: "Test the mortgage before you tour",
        body: "Enter the loan amount, rate and term, then add an extra monthly payment to see how many months early you could be finished.",
      },
      {
        title: "Check retirement after the mortgage",
        body: "A larger payment changes what you can contribute. Project the nest egg with the new monthly figure and compare it with the current plan.",
      },
    ],
    scenarioSlug: "seed-offer-2026",
  },
  {
    slug: "freelancers",
    name: "Freelancers",
    headline: "Revenue is uneven. Your tax reserve and runway should not be.",
    summary:
      "For independent designers, developers and consultants: set aside tax per invoice, keep runway on the board, and price quotes with confidence.",
    calculators: ["freelance-tax", "savings-runway", "invoice-quote", "vat-sales-tax", "currency-converter", "income-tax-brackets"],
    outcomes: [
      {
        title: "Know the set-aside before the invoice clears",
        body: "The freelance tax calculator splits every payment into take-home, tax and buffer — plus the per-$1,000 rate you can apply at a glance.",
      },
      {
        title: "Watch runway, not just revenue",
        body: "Save one runway scenario and update cash and expenses each month. The board keeps the history so you can see the trend.",
      },
      {
        title: "Quote in any currency",
        body: "Convert an international quote with the fee included, then build the invoice with a deposit and the balance due on delivery.",
      },
    ],
    scenarioSlug: "seed-studio-runway",
  },
  {
    slug: "businesses",
    name: "Small businesses",
    headline: "The numbers a small studio checks every week, without a spreadsheet.",
    summary:
      "For small teams and studios: sales tax on invoices, a cash buffer for payroll, and the debt schedule on the equipment loan.",
    calculators: ["invoice-quote", "vat-sales-tax", "savings-runway", "loan-mortgage", "currency-converter", "compound-interest"],
    outcomes: [
      {
        title: "Tax-inclusive pricing without the maths",
        body: "Add or remove VAT on any amount, and see the tax share of the gross price before you publish a price list.",
      },
      {
        title: "A buffer you can point to",
        body: "Model the months of payroll your cash covers at the current burn, and the date it would run out if revenue stopped.",
      },
      {
        title: "Loan schedule in one view",
        body: "The yearly amortization table shows principal, interest and remaining balance for any equipment or property loan.",
      },
    ],
    scenarioSlug: "seed-studio-mortgage",
  },
];

export function getSolution(slug: string): Solution | undefined {
  return SOLUTIONS.find((s) => s.slug === slug);
}

/* ------------------------------------------------------------------ */

export const FEATURES: { icon: string; title: string; body: string }[] = [
  {
    icon: "calculator",
    title: "Ten calculators, one engine",
    body: "Pay, tax, borrowing, saving and business maths share a single typed TypeScript engine with unit tests — no duplicated formulas.",
  },
  {
    icon: "layers",
    title: "One scenario board",
    body: "Pin any calculation as a named scenario. Saved in localStorage, ready to reopen, duplicate or compare in a table and chart.",
  },
  {
    icon: "trending",
    title: "Self-contained SVG charts",
    body: "Donut, line, bar and sparkline charts drawn by hand in SVG — no chart library, no runtime dependency, themed by design tokens.",
  },
  {
    icon: "sun",
    title: "Light and dark, done properly",
    body: "Every colour, shadow and chart tone is a CSS variable with a dark counterpart. The mode is remembered and respects the OS choice.",
  },
  {
    icon: "grid",
    title: "Responsive from 360px",
    body: "Editorial marketing pages, a calculator workbench and an app shell with sidebar — all usable on a phone and sharp on a 1440px screen.",
  },
  {
    icon: "settings",
    title: "Tokenised and easy to re-skin",
    body: "Colours, type scale, radii, spacing and shadows live in one globals.css block. Change the accent and every page follows.",
  },
];

/* ------------------------------------------------------------------ */

export const FAQS: { q: string; a: string }[] = [
  {
    q: "What exactly is Finboard?",
    a: "A complete finance calculator and planning suite template: ten working calculators, a scenario board that saves results in the browser, editorial marketing pages, and an app shell — built with Next.js, React 19, TypeScript and Tailwind CSS 4.",
  },
  {
    q: "Does it need a backend or database?",
    a: "No. Every calculation runs in the browser from a pure TypeScript engine, and scenarios are stored in localStorage. That is what makes it a zero-setup static deployment; the storage layer is one module (src/lib/scenarios.ts) if you want to connect an API.",
  },
  {
    q: "Which tax tables are included?",
    a: "The Income Tax Brackets calculator ships with the 2025 US federal brackets and standard deduction. Other calculators take rates you supply, so they work in any currency or country. The bracket table is data in the registry — swap it for your own.",
  },
  {
    q: "Are the currency rates live?",
    a: "No — they are sample rates stored as editable data in the calculator registry. Replace them with an exchange-rate feed before using the calculator for real conversions.",
  },
  {
    q: "Can I use Finboard for client projects?",
    a: "Yes. One license per end product; change the brand, colours and calculators freely. Reselling the template itself is not permitted.",
  },
  {
    q: "Does it support light and dark mode?",
    a: "Both are first-class themes. The site follows the system preference by default, the toggle persists the choice, and a tiny inline script applies the theme before first paint so there is no flash.",
  },
  {
    q: "Is the number of pages really 35?",
    a: "Yes — 35 routes plus a 404 page: marketing, four journal articles, ten calculator pages, the dashboard, scenario builder and detail, settings, three auth pages and two legal pages. See docs/IA.md for the full route map.",
  },
  {
    q: "Is Finboard financial advice?",
    a: "No. It is a calculator template with sample data. Outputs are estimates and should not be relied on for tax, investment or legal decisions.",
  },
];

/* ------------------------------------------------------------------ */

export const PRICING_TIERS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Try the suite with your own numbers.",
    features: ["All 10 calculators", "Save 3 scenarios on your board", "Light and dark mode", "No account needed"],
    cta: "Open the dashboard",
    href: "/dashboard",
    featured: false,
  },
  {
    name: "Plus",
    price: "$8",
    period: "per month",
    description: "For one person running a full plan.",
    features: ["Unlimited scenarios", "Compare up to 3 scenarios", "Scenario notes and history", "Print-ready schedules"],
    cta: "Start free, upgrade later",
    href: "/signup",
    featured: true,
  },
  {
    name: "Studio",
    price: "$24",
    period: "per month",
    description: "For a small team sharing one board.",
    features: ["Everything in Plus", "5 team seats", "Shared scenario library", "Custom tax tables and rates"],
    cta: "Talk to us",
    href: "/contact",
    featured: false,
  },
];

export const CHANGELOG: { version: string; date: string; title: string; body: string }[] = [
  {
    version: "2.1.0",
    date: "2026-12-29",
    title: "Sprint 2 — depth, states and accessibility",
    body: "Demo account menu, CSV export and print views, edit-in-place scenarios, comparison deltas, Journal search and tags, undo toasts, currency and locale switching, error/loading states.",
  },
  { version: "2.0.0", date: "2026-12-29", title: "Finboard v2 — calculator suite", body: "Ten calculators, scenario board with comparison, redesign with design tokens and 15 components." },
  { version: "1.1.0", date: "2026-12-20", title: "Retirement and compound interest", body: "Added inflation-adjusted projections and compounding frequencies." },
  { version: "1.0.0", date: "2026-12-17", title: "First release", body: "Take-home pay, freelance tax, loan and savings calculators with SVG charts." },
];
