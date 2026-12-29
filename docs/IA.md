# Finboard — Information Architecture (35 routes + 404)

- **Product:** Finboard — Finance Calculator & Planning Suite
- **Stack:** Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS 4
- **Route count:** **35 routes** (+ system `/404` page) → **38 exported HTML files** (35 routes + `404.html` + `/404/index.html` + `/_not-found/index.html`)
- **Nav model:** one site header (marketing + calculators), one app sidebar (dashboard), one auth layout
- **Current state:** Sprint 2 (v2.1) — every route exists in the static export and is linked from navigation. Full page ↔ component mapping: `docs/COMPONENT-MAP.md`.

---

## 1. Route map

### A. Marketing & content — 15 routes

| # | Route | Page | Purpose | Key content / actions | States & data |
|---|---|---|---|---|---|
| 1 | `/` | Home | Position the product, show the "one board" hook, index the 10 calculators, route to hub & board | Hero + live sample board (4 seed scenarios computed by the engine, follows display currency/locale), fact strip, calculator index, 3-step board story, 6 features, journal teaser (4 posts), CTA | Static; seed summaries from registry |
| 2 | `/features` | Features | Explain what ships: engine, board, SVG charts, themes, responsiveness, tokens, export/print, a11y | 6 feature cards, calculator index, component chips | Static |
| 3 | `/solutions` | Solutions overview | Pick an audience | 3 audience cards with calculator chips | Static |
| 4 | `/solutions/personal` | Solution · Personal | Salaried professionals: offers, mortgage, retirement | Outcomes ×3, calculator list, sample scenario card (live value) | Static (`generateStaticParams`) |
| 5 | `/solutions/freelancers` | Solution · Freelancers | Freelancers: tax set-aside, runway, quotes | Outcomes ×3, calculator list, sample scenario | Static |
| 6 | `/solutions/businesses` | Solution · Small businesses | Studios: VAT, buffer, equipment loan | Outcomes ×3, calculator list, sample scenario | Static |
| 7 | `/pricing` | Pricing | Free / Plus $8 / Studio $24 tiers + billing FAQ | 3 tier cards, 3-question accordion, sample-data note | Static |
| 8 | `/about` | About | Story, principles, by-the-numbers | Principles ×3, fact list, sample-data notice | Static |
| 9 | `/contact` | Contact | Contact form | Name, email, topic select, message; validation; loading; success panel; error messages | Client validation, success state |
| 10 | `/faq` | FAQ | 8 product questions (scope, no backend, tax tables, currency rates, license, themes, route count, disclaimer) | `<details>` accordion, side links | Static |
| 11 | `/blog` | Journal index | 4 articles with search & filters | Search box (title/excerpt/tags), category tabs, tag chips with counts, result count (aria-live), lead article + grid, deep links (`?q=`, `?category=`, `?tag=`), empty state + clear filters | Client (`BlogIndex`), static data |
| 12 | `/blog/take-home-pay-mistakes` | Article · Income | Take-home pay deductions | TOC, 4 sections, key takeaways, related calculator CTA, tags | Static (`generateStaticParams`) |
| 13 | `/blog/emergency-fund-runway` | Article · Planning | Runway for freelancers | 4 sections, takeaways, related calculator | Static |
| 14 | `/blog/freelance-tax-quarters` | Article · Tax | Quarterly tax rhythm | 4 sections, takeaways, related calculator | Static |
| 15 | `/blog/extra-loan-payments` | Article · Borrowing | How extra loan payments bend amortization | 4 sections (with numbers matching the engine: $300k @ 6.5% 30y + $200 → 277 months, $103,449 saved), takeaways, related calculator | Static |

### B. Calculators — 11 routes

| # | Route | Calculator | Purpose | Inputs | Outputs (metrics, charts, table) |
|---|---|---|---|---|---|
| 16 | `/calculators` | **Calculator hub** | Find a calculator | Search box (live filter), category tabs (All 10 · Income 2 · Borrowing 1 · Saving & planning 3 · Business 4) | 10 cards with "at defaults" headline value; result count (aria-live); empty search state with clear action |
| 17 | `/calculators/take-home-pay` | Take-Home Pay | Net pay per year / month / paycheck | Salary, bonus, retirement %, tax %, social %, pay frequency | Net annual (primary), net monthly, per paycheck, total deductions · donut · annual & monthly table |
| 18 | `/calculators/freelance-tax` | Freelance Tax Set-Aside | What to set aside per invoice | Monthly revenue, variable %, fixed expenses, tax %, buffer % | Monthly take-home (primary), monthly set-aside, quarterly tax reserve, annual take-home · donut · table |
| 19 | `/calculators/loan-mortgage` | Loan & Mortgage | Payment, interest, payoff date | Amount, rate, term, extra monthly | Monthly payment (primary), total interest, payoff time, interest saved · donut · balance line chart · yearly amortization table (scroll) — **CSV export + print** |
| 20 | `/calculators/savings-runway` | Savings & Runway | Two modes: growth / runway | Mode select; growth inputs OR runway inputs (conditional) | Future value / runway months (primary), secondary metrics · donut · line chart · table |
| 21 | `/calculators/income-tax-brackets` | Income Tax Brackets | Progressive tax, 2025 US federal tables | Annual income, filing status, pre-tax deductions, itemized deductions | Federal tax (primary), after-tax income, marginal bracket, monthly withholding · bar chart tax by bracket · donut · bracket table + footnote |
| 22 | `/calculators/vat-sales-tax` | VAT & Sales Tax | Add or remove tax | Amount, rate, mode (net→add / gross→remove) | Gross total (primary), tax, net, rate · donut · table |
| 23 | `/calculators/retirement-projection` | Retirement Projection | Nest egg at retirement age | Current age, retirement age, savings, monthly contribution, return, inflation, income | Nest egg (primary), today's money, monthly income (4% rule), growth · donut · projected vs real line chart |
| 24 | `/calculators/invoice-quote` | Invoice & Quote | Total from line items | Line-item editor (description, qty, unit price in display currency; add/remove), discount %, tax %, deposit % | Invoice total (primary), deposit due, balance, tax · donut · line-item table + footnote |
| 25 | `/calculators/currency-converter` | Currency Converter | Cross-rates and fees, 11 currencies | Amount (literal, symbol follows `from`), from, to, fee % | Converted amount (primary, in `to` currency), rate, fee, effective rate · donut · rate table + footnote |
| 26 | `/calculators/compound-interest` | Compound Interest | Frequency, APY, doubling | Principal, monthly contribution, rate, years, compounding | Final value (primary), total interest, APY, total invested · donut · balance vs invested line |

**Every calculator page shares the same structure:** breadcrumb → header (icon, category badge, title, tagline, description) → two-column workbench (inputs card with Reset + "Save to board" | results: primary metric, secondary metrics, charts, details table with **Export CSV** + **Print**, footnote) → editorial block (formula, assumptions, FAQ accordion, related calculators, "keep this result" panel).

**Workbench states:** live recalculation on every keystroke; money inputs show the active display currency and store USD base; Reset to sample values (toast); Save-to-board modal with name validation → success toast; CSV export toast; print-only document header when printing.

### C. App — 7 routes

| # | Route | Page | Purpose | Key features | States |
|---|---|---|---|---|---|
| 27 | `/dashboard` | Scenario board | See, manage and compare saved scenarios | Summary strip; category tabs; compare button (2–3 selection, 4th click → toast); comparison panel (table with **Δ vs baseline row** when same calculator + bar chart, currency-aware); scenario cards with primary metric, sparkline, Open / Duplicate / Delete; **Undo toast** after delete; Reset board with **Undo**; footer storage note | **loading** (skeleton cards) · **empty** (empty-state + Load sample board + 3-step mini guide) · **loaded** · filtered-empty · delete confirm modal · reset confirm modal · toasts |
| 28 | `/dashboard/new` | New scenario builder | Compose a scenario without leaving the board | Name, calculator select, conditional inputs (incl. line-item editor), note, live preview metrics; "Start from a sample" chips; Save → redirect to board; validation | Validation error · live preview · success toast → redirect |
| 29 | `/dashboard/scenario` | Scenario detail (`?id=`) | Full breakdown + **edit** of one saved scenario | Breadcrumb, title + calculator badge + updated time + **Auto-saved** indicator; actions Open calculator / Duplicate / Delete (Undo toast); **Edit scenario** panel: name, note, all calculator inputs recalculating live and saving on each change; ResultPanel with CSV export + print | **loading** skeleton · **not found** empty state · **ready** · delete confirm modal · fallback "could not be calculated" |
| 30 | `/settings` | Settings | Preferences | Appearance cards (Light / Dark); **Currency & locale** selects (11 / 10) with live formatting preview + reset; read-only workspace profile; data & storage (scenario count, Reset board with Undo); tax tables & rates note; storage keys | Theme selected · toast on currency/locale/reset · reset confirm modal |
| 31 | `/signin` | Sign in (demo) | Sample auth flow + demo account | Email + password fields, remember me, forgot link, **"Use the demo account — Nora Alvarez"**, "Continue without an account" | Field validation · loading ("Signing in…") · success panel (with sign out) |
| 32 | `/signup` | Sign up (demo) | Sample auth flow | Name, email, password, terms checkbox | Field validation (incl. terms) · loading · success panel (creates localStorage session) |
| 33 | `/forgot-password` | Forgot password (demo) | Sample recovery flow | Email field | Validation · loading · "Check your inbox" success panel |

### D. Legal — 2 routes

| # | Route | Page | Content |
|---|---|---|---|
| 34 | `/legal/terms` | Terms of Service | What Finboard is, template license (one end product; no resale), acceptable use, no warranty, changes |
| 35 | `/legal/privacy` | Privacy Policy | Nothing collected; localStorage keys (`finboard.scenarios.v1`, `finboard.prefs.v1`, `finboard.session.v1`, `finboard.theme`); no cookies; user choices; contact |

### System

| Route | File | Notes |
|---|---|---|
| `/404` (any unknown path) | `src/app/not-found.tsx` → `404.html` | "This page isn't on the board." + links to home, hub and 4 popular calculators |
| Site error boundary | `src/app/(site)/error.tsx` | Unexpected error panel for marketing/calculator routes; "Try again" (`reset`), calculators/home links, digest reference |
| App error boundary | `src/app/(app)/error.tsx` | Error panel inside the sidebar shell; reassures that scenarios stay in localStorage; Try again / Back to the board / Settings |
| Root error boundary | `src/app/global-error.tsx` | Inline-styled fallback if the root layout fails |
| Loading UI | `src/app/(site)/loading.tsx`, `src/app/(app)/loading.tsx` | Skeleton page / skeleton cards |

---

## 2. Navigation map

**Site header (sticky, marketing + calculators)**
`finboard.` · Calculators · Solutions · Pricing · Journal · About · [theme toggle] · **Account menu** (when signed in: avatar + name → Dashboard · Settings · Sign out) or **Sign in** · **Open dashboard**
Mobile: logo · theme toggle · menu button → drawer with the 5 links, account row (if signed in) and Sign in / Open dashboard.

**Site footer (4 columns)**
- Product: All 10 calculators · Scenario dashboard · Features · Pricing
- Solutions: Personal finance · Freelancers · Small businesses
- Resources: Journal · FAQ · About · Contact
- Legal: Terms · Privacy

**App sidebar (dashboard, settings)**
Workspace: Overview (`/dashboard`) · New scenario (`/dashboard/new`) · Settings
Explore: All calculators · Back to site
Bottom: account menu (signed in: avatar + email → Dashboard · Settings · Sign out) or guest card (Nora Alvarez initials · "Guest workspace · not signed in" → Sign in) + **New scenario** CTA
Mobile: top bar with logo, theme toggle, drawer navigation.

**Calculator hub ↔ calculator pages:** hub cards → detail; detail breadcrumb → hub; detail "Related calculators" → 3 sibling pages; detail "Save to board" → dashboard.

---

## 3. Primary user flows

1. **Calculate → pin → compare (core loop)**
   `/calculators` → `/calculators/loan-mortgage` → adjust inputs → *Save to board* (modal → name) → toast → `/dashboard` → select 2–3 → *Compare* → comparison panel with headline, **Δ vs baseline** and chart → *Open* → `/dashboard/scenario?id=…`.
2. **Edit a saved scenario**
   `/dashboard/scenario?id=…` → change an input (or name/note) → headline recalculates → *Auto-saved* → reload keeps it → **Export CSV** / **Print**.
3. **Delete & undo**
   Dashboard or detail → Delete → confirm → toast with **Undo** → scenario restored at its original position (or reset board → Undo restores everything).
4. **Currency & locale**
   `/settings` → Display currency (e.g. KRW) + Locale (e.g. de-DE) → preview updates → every calculator, hub "at defaults", home sample board, dashboard card, comparison, scenario detail and CSV re-format; inputs convert typed values back to USD base. *Reset to USD · en-US* restores defaults.
5. **Demo account**
   `/signin` → "Use the demo account" (or valid form) → header/sidebar show the account menu → persists across reload → *Sign out* → guest state.
6. **Journal**
   `/blog` → search "runway" → 1 article; tag `#freelance` → 2; category `Borrowing` → 1; combined filters → empty state with clear; deep link `/blog?tag=mortgage`.
7. **Learn → calculate**
   `/blog/*` → related calculator CTA → calculator page.
8. **Compose from the dashboard**
   `/dashboard` → *New scenario* → pick calculator → fill inputs → live preview → save → redirects to board.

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
- Currency rates: editable sample table (units per 1 USD) for 11 currencies in `src/lib/prefs.ts`.
- Journal: 4 articles with tags (`paycheck`, `salary`, `tax`, `retirement`, `runway`, `freelance`, `cash-flow`, `quarterly`, `loan`, `mortgage`, `amortization`, `interest`).

---

## 5. State inventory

- **Empty:** dashboard (no scenarios), filtered dashboard (category), hub search, journal filters, scenario not found.
- **Loading:** dashboard skeleton cards, scenario detail skeleton, site/app `loading.tsx`, auth buttons ("Signing in…", "Creating account…", "Sending…"), contact ("Sending…").
- **Error:** form field errors (`role=alert`), invalid save name, 404, site/app/global error boundaries, scenario fallback.
- **Success:** save toast, duplicate toast, delete/undo toasts, reset/undo toast, CSV export toast, currency/locale toast, auth success panels, contact success panel, "Auto-saved" indicator.
- **Disabled:** compare button (<2 selected), reset board (0 scenarios), remove line item when only one row, sign-in/sign-up while loading.
- **Print:** `.no-print` chrome hidden, `.print-only` document header shown, table max-height released, light palette forced.

---

## 6. What is *not* included

- Backend/auth persistence (real accounts, cloud sync) — template is intentionally localStorage-only; the demo session and auth pages are UI demos.
- Figma design file — the design system ships as code (`globals.css`, components, `design-tokens.json`).
- Presentation kit images — planned in `docs/PRESENTATION-PLAN.md` for Sprint 3 (not shipped in this build).
- Live exchange rates — static sample table; replace with a feed for production.
