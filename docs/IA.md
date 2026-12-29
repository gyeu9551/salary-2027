# Finboard — Information Architecture (34 routes + 404)

- **Product:** Finboard — Finance Calculator & Planning Suite
- **Stack:** Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS 4
- **Route count:** **34 routes** (+ system `/404` page) → **37 exported HTML files** (incl. `/404/index.html` and `/_not-found/index.html`)
- **Nav model:** one site header (marketing + calculators), one app sidebar (dashboard), one auth layout

Route counts shown as implemented in Sprint 1. Every route exists in the static export and is linked from navigation.

---

## 1. Route map

### A. Marketing & content — 14 routes

| # | Route | Page | Purpose | Key content / actions | States & data |
|---|---|---|---|---|---|
| 1 | `/` | Home | Position the product, show the "one board" hook, index the 10 calculators, routes to hub & board | Hero + live sample board (4 seed scenarios computed by the engine), fact strip, calculator index, 3-step board story, 6 features, journal teaser, CTA | Static; seed scenario summaries from registry |
| 2 | `/features` | Features | Explain what ships: engine, board, SVG charts, themes, responsiveness, tokens | 6 feature cards, calculator index, 15-component chips | Static |
| 3 | `/solutions` | Solutions overview | Pick an audience | 3 audience cards with calculator chips | Static |
| 4 | `/solutions/personal` | Solution · Personal | Salaried professionals: offers, mortgage, retirement | Outcomes ×3, calculator list, sample scenario card | Static (`generateStaticParams`) |
| 5 | `/solutions/freelancers` | Solution · Freelancers | Freelancers: tax set-aside, runway, quotes | Outcomes ×3, calculator list, sample scenario | Static |
| 6 | `/solutions/businesses` | Solution · Small businesses | Studios: VAT, buffer, equipment loan | Outcomes ×3, calculator list, sample scenario | Static |
| 7 | `/pricing` | Pricing | Free / Plus $8 / Studio $24 tiers + billing FAQ | 3 tier cards, 3-question accordion, note that pricing is sample data | Static |
| 8 | `/about` | About | Story, principles, by-the-numbers | Principles ×3, fact list, sample-data notice | Static |
| 9 | `/contact` | Contact | Contact form | Name, email, topic select, message; validation; loading; success panel; error messages | Client validation, success state |
| 10 | `/faq` | FAQ | 8 product questions (scope, no backend, tax tables, currency rates, license, themes, route count, disclaimer) | `<details>` accordion, side links | Static |
| 11 | `/blog` | Journal index | 3 articles | Lead article + 2 cards | Static |
| 12 | `/blog/take-home-pay-mistakes` | Article · Income | Take-home pay deductions | TOC, 4 sections, key takeaways, related calculator CTA | Static |
| 13 | `/blog/emergency-fund-runway` | Article · Planning | Runway for freelancers | 4 sections, takeaways, related calculator | Static |
| 14 | `/blog/freelance-tax-quarters` | Article · Tax | Quarterly tax rhythm | 4 sections, takeaways, related calculator | Static |

### B. Calculators — 11 routes

| # | Route | Calculator | Purpose | Inputs | Outputs (metrics, charts, table) |
|---|---|---|---|---|---|
| 15 | `/calculators` | **Calculator hub** | Find a calculator | Search box (debounced-live filter), category tabs (All 10 · Income 2 · Borrowing 1 · Saving & planning 3 · Business 4) | 10 cards with "at defaults" headline value; result count (aria-live); empty search state with clear action |
| 16 | `/calculators/take-home-pay` | Take-Home Pay | Net pay per year / month / paycheck | Salary, bonus, retirement %, tax %, social %, pay frequency | Net annual (primary), net monthly, per paycheck, total deductions · donut (take-home / tax / retirement / social) · annual & monthly table |
| 17 | `/calculators/freelance-tax` | Freelance Tax Set-Aside | What to set aside per invoice | Monthly revenue, variable %, fixed expenses, tax %, buffer % | Monthly take-home (primary), monthly set-aside, quarterly tax reserve, annual take-home · donut · monthly/annual table |
| 18 | `/calculators/loan-mortgage` | Loan & Mortgage | Payment, interest, payoff date | Amount, rate, term, extra monthly | Monthly payment (primary), total interest, payoff time, interest saved · donut principal/interest · balance line chart · yearly amortization table (scroll) |
| 19 | `/calculators/savings-runway` | Savings & Runway | Two modes: growth / runway | Mode select; growth: starting balance, monthly contribution, return, years · runway: cash, expenses, income | Growth: future value (primary), interest earned, total invested · donut · balance vs contributions line · Runway: runway months/date (primary), monthly burn, surplus · cash line |
| 20 | `/calculators/income-tax-brackets` | Income Tax Brackets | Progressive tax, 2025 US federal tables | Annual income, filing status, pre-tax deductions, itemized deductions | Federal tax (primary), after-tax income, marginal bracket, monthly withholding · bar chart tax by bracket · donut · bracket table + taxable-income footnote |
| 21 | `/calculators/vat-sales-tax` | VAT & Sales Tax | Add or remove tax | Amount, rate, mode (net→add / gross→remove) | Gross total (primary), tax, net, rate · donut · table |
| 22 | `/calculators/retirement-projection` | Retirement Projection | Nest egg at retirement age | Current age, retirement age, savings, monthly contribution, return, inflation, income | Nest egg (primary), today's money, monthly income (4% rule), growth · donut contributions/growth · projected vs real line chart |
| 23 | `/calculators/invoice-quote` | Invoice & Quote | Total from line items | Line-item editor (description, qty, unit price; add/remove), discount %, tax %, deposit % | Invoice total (primary), deposit due, balance, tax · donut · line-item table + footnote |
| 24 | `/calculators/currency-converter` | Currency Converter | Cross-rates and fees, 11 currencies | Amount, from, to, fee % | Converted amount (primary), rate, fee, effective rate · donut · rate table (sample rates) + footnote |
| 25 | `/calculators/compound-interest` | Compound Interest | Frequency, APY, doubling | Principal, monthly contribution, rate, years, compounding | Final value (primary), total interest, APY, total invested · donut · balance vs invested line |

**Every calculator page shares the same structure:** breadcrumb → header (icon, category badge, title, tagline, description) → two-column workbench (inputs card with Reset + "Save to board" | results: primary metric, secondary metrics, charts, details table, footnote) → editorial block (formula, assumptions, FAQ accordion, related calculators, "keep this result" panel).
**Workbench states:** live recalculation on every keystroke; Reset to sample values (toast); Save-to-board modal with name validation (error state) → success toast.

### C. App — 7 routes

| # | Route | Page | Purpose | Key features | States |
|---|---|---|---|---|---|
| 26 | `/dashboard` | Scenario board | See, manage and compare saved scenarios | Summary strip (saved count, calculators in use, last updated, selected to compare); category tabs; compare button (2–3 selection, 4th click → toast); comparison panel (transposed table + bar chart only when scenarios share one calculator); scenario cards with primary metric, sparkline, Open / Duplicate / Delete; footer storage note + Reset board | **loading** (skeleton cards) · **empty** (empty-state + Load sample board + 3-step mini guide) · **loaded** · filtered-empty · delete confirm modal · reset confirm modal · toasts |
| 27 | `/dashboard/new` | New scenario builder | Compose a scenario without leaving the board | Name, calculator select, conditional inputs (incl. line-item editor), note, live preview metrics; "Start from a sample" chips; Save → redirect to board; validation | Validation error · live preview · success toast → redirect |
| 28 | `/dashboard/scenario` | Scenario detail (`?id=`) | Full breakdown of one saved scenario | Breadcrumb, title + calculator badge + updated time, note; actions Open calculator / Duplicate / Delete; "Inputs used" list; full ResultPanel (recomputed live) | **loading** skeleton · **not found** empty state · **ready** · delete confirm modal |
| 29 | `/settings` | Settings | Preferences | Appearance cards (Light / Dark, persisted); read-only workspace profile; data & storage (scenario count, Reset board modal); tax tables & rates note | Theme selected state · reset confirm modal · toast |
| 30 | `/signin` | Sign in (demo) | Sample auth flow | Email + password fields, remember me, forgot link, "Continue without an account" | Field validation · loading ("Signing in…") · success panel |
| 31 | `/signup` | Sign up (demo) | Sample auth flow | Name, email, password, terms checkbox | Field validation (incl. terms) · loading · success panel |
| 32 | `/forgot-password` | Forgot password (demo) | Sample recovery flow | Email field | Validation · loading · "Check your inbox" success panel |

### D. Legal — 2 routes

| # | Route | Page | Content |
|---|---|---|---|
| 33 | `/legal/terms` | Terms of Service | What Finboard is, template license (one end product; no resale), acceptable use, no warranty, changes |
| 34 | `/legal/privacy` | Privacy Policy | Nothing collected; localStorage keys (`finboard.scenarios.v1`, `finboard.theme`); no cookies; user choices; contact |

### System

| Route | File | Notes |
|---|---|---|
| `/404` (any unknown path) | `src/app/not-found.tsx` → `404.html` | "This page isn't on the board." + links to home, hub and 4 popular calculators |

---

## 2. Navigation map

**Site header (sticky, marketing + calculators)**
`finboard.` · Calculators · Solutions · Pricing · Journal · About · [theme toggle] · Sign in · **Open dashboard**

**Site footer (4 columns)**
- Product: All 10 calculators · Scenario dashboard · Features · Pricing
- Solutions: Personal finance · Freelancers · Small businesses
- Resources: Journal · FAQ · About · Contact
- Legal: Terms · Privacy

**App sidebar (dashboard, settings)**
Workspace: Overview (`/dashboard`) · New scenario (`/dashboard/new`) · Settings
Explore: All calculators · Back to site
Bottom: workspace chip (Nora Alvarez · Alvarez Studio) + **New scenario** CTA
Mobile: top bar with logo, theme toggle, drawer navigation.

**Calculator hub ↔ calculator pages:** hub cards → detail; detail breadcrumb → hub; detail "Related calculators" → 3 sibling pages; detail "Save to board" → dashboard.

---

## 3. Primary user flows

1. **Calculate → pin → compare (core loop)**
   `/calculators` → `/calculators/loan-mortgage` → adjust inputs → *Save to board* (modal → name) → toast → `/dashboard` → select 2–3 → *Compare* → comparison panel → *Open* → `/dashboard/scenario?id=…`.
2. **Start from a sample**
   `/dashboard` (empty) → *Load sample board* → 4 seed scenarios → open "Studio mortgage" → *Open calculator* → tweak → save a copy.
3. **Compose from the dashboard**
   `/dashboard` → *New scenario* → pick calculator → fill inputs → live preview → save → redirects to board.
4. **Auth (demo)**
   `/signin` ↔ `/signup` ↔ `/forgot-password` → success panels → dashboard.
5. **Learn → calculate**
   `/blog/*` → related calculator CTA → calculator page.

---

## 4. Sample data story (Finish)

One fictional workspace appears consistently across seeds, sample board, settings, auth success messages and copy:

- **Nora Alvarez** — independent product designer, **Alvarez Studio**, reporting currency **USD**, locale `en-US`
- Seed scenarios (fixed IDs so `/dashboard/scenario?id=…` works in static hosting):
  - `seed-offer-2026` — Job offer — Senior product designer (take-home pay: $115,000 + $10,000, 6% retirement, 22% tax, 7.65% social, bi-weekly)
  - `seed-studio-mortgage` — Studio mortgage — 30-year fixed ($380,000, 6.5%, 30 yr, +$200/mo)
  - `seed-studio-runway` — Studio runway — 6-month buffer ($24,000 cash, $4,200 expenses, $1,500 income)
  - `seed-retire-64` — Retire at 64 — base case (age 32→64, $24,000 saved, $700/mo, 6.5% return, 2.5% inflation)
- Tax tables: 2025 US federal brackets + standard deduction ($15,750 / $31,500 / $23,625).
- Currency rates: editable sample table (units per 1 USD) for 11 currencies.

---

## 5. What is *not* in Sprint 1 (planned)

- Backend/auth persistence (accounts, cloud sync) — template is intentionally localStorage-only.
- Figma design file (Sprint 3 decision: ship without Figma and state it, per Square/BetaCRM/Finto precedent).
- Presentation kit: thumbnail 1208×840, cover 1400×600, detail 1800×1360 ×8, full previews, optional MP4 (Sprint 3).
- Buyer PDF quick-start guide (Sprint 3), journal search & pagination, print/export of schedules (Sprint 2).
