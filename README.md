# Finboard — Finance Calculator & Planning Suite

**Every paycheck, loan and runway on one board.**

A complete, production-ready finance template: **10 working calculators**, a **scenario board** that saves
and compares your results in the browser, an editorial marketing site and a tokenised design system.
Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4**, exported as a fully static site.

- Live preview: https://gyeu9551.github.io/salary-2027/finboard/
- **35 routes (+ 404)** · **17 UI primitives + 16 feature components** · **76 unit tests** · 0 chart dependencies
- Light + dark themes · responsive from 360 px · accessible (WCAG AA contrast, keyboard, focus) · CSV export + print view
- **AI-Ready:** `AGENTS.md`, `design-tokens.json`, `docs/COMPONENT-MAP.md`, `docs/Finboard-Quickstart.pdf`

![Finboard home — light](docs/screenshots/01-home-light.png)

---

## 1. Requirements

- **Node.js 20.9 or newer** (tested on Node 22.12)
- npm 10+ (or pnpm / yarn / bun — scripts are plain `next` / `vitest` commands)

## 2. Quick start

```bash
npm install         # install dependencies
npm run dev         # http://localhost:3000
npm run build       # static export → ./out
npm run build:pages # static export with basePath /salary-2027/finboard (current GitHub Pages project site)
npm run typecheck   # tsc --noEmit
npm test            # 76 unit tests (Vitest)
```

`npm run build` writes a fully static site to `out/` — open it with any static server
(`npx serve out`) or upload it to any host.

## 3. What is inside

| Area | Routes | Notes |
|---|---|---|
| Home | `/` | Editorial hero with a live sample board (computed by the engine, follows currency/locale), calculator index, 3-step story, features, journal teaser |
| Calculator hub | `/calculators` | Search + category filter + result count + empty state |
| Calculators | `/calculators/[slug]` ×10 | Take-home pay · Freelance tax · Loan & mortgage · Savings & runway · Income tax brackets · VAT & sales tax · Retirement projection · Invoice & quote · Currency converter · Compound interest — live metrics, SVG charts, schedule, CSV export + print, formula/assumptions/FAQ |
| Dashboard | `/dashboard` | Scenario board: open, duplicate, delete (**Undo** toast), compare up to 3 with bar chart and **Δ vs baseline** row, reset with Undo, empty/loading/loaded states |
| Scenario builder & detail | `/dashboard/new`, `/dashboard/scenario?id=` | Compose a scenario with live preview, or open one and **edit inputs in place** (recalculates live, auto-saves), export CSV/print |
| Settings | `/settings` | Theme, **display currency (11) & locale (10)** with live formatting preview, workspace profile (sample), board reset with Undo, rate-table notes |
| Auth (demo) | `/signin`, `/signup`, `/forgot-password` | Client-side validation, loading and success states, one-click demo account; session in localStorage drives the header **account menu** |
| Marketing & journal | `/features`, `/solutions` ×4, `/pricing`, `/about`, `/contact`, `/faq`, `/blog` ×5 | Real copy, shared components; Journal has **search, category tabs and tag filters** + 4 full articles with tags |
| Legal | `/legal/terms`, `/legal/privacy` | Terms + privacy |
| System | 404, `error.tsx` (site/app), `global-error.tsx`, `loading.tsx` (site/app) | Error boundaries, skeletons, not-found |

Full route-by-route IA: [`docs/IA.md`](docs/IA.md) · Page ↔ component map: [`docs/COMPONENT-MAP.md`](docs/COMPONENT-MAP.md) ·
Architecture: [`ARCHITECTURE.md`](ARCHITECTURE.md) · Design system: [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) ·
Licenses: [`docs/LICENSES.md`](docs/LICENSES.md) · AI agent guide: [`AGENTS.md`](AGENTS.md) ·
Quick start PDF: [`docs/Finboard-Quickstart.pdf`](docs/Finboard-Quickstart.pdf)

### Screenshots

| | |
|---|---|
| ![Scenario board with comparison delta](docs/screenshots/04-dashboard-compare.png) **Dashboard — compare with Δ vs baseline row** | ![Scenario detail edit-in-place](docs/screenshots/05-scenario-detail.png) **Scenario detail — edit in place, auto-saved** |
| ![Settings currency and locale](docs/screenshots/02-settings-currency.png) **Settings — currency & locale (KRW preview)** | ![Loan calculator](docs/screenshots/03-calculator-loan.png) **Loan & mortgage calculator — CSV + print** |
| ![Journal filters](docs/screenshots/06-journal-filter.png) **Journal — search, category and tag filters** | ![Account menu](docs/screenshots/07-account-menu.png) **Demo session — account menu** |
| ![Dashboard dark](docs/screenshots/08-dashboard-dark.png) **Dark theme** | ![Mobile home](docs/screenshots/09-mobile-home.png) **Mobile (390 px)** |

More: `docs/screenshots/10-print-view.png` (print stylesheet).

### Sprint 2 highlights (v2.1)

- **Account menu & demo session** — sign in from `/signin` (or the one-click demo account); avatar menu in the header, sidebar and mobile menu; Escape/outside-click close with focus return; sign out.
- **CSV export + print view** — every table (amortization schedule, tax brackets, invoice lines…) exports to RFC 4180 CSV with UTF-8 BOM, and `@media print` strips the chrome, forces the light palette, releases table height and adds a document header.
- **Edit-in-place scenarios** — `/dashboard/scenario/?id=…` now edits name, note and every calculator input; results recalculate on each keystroke and save automatically.
- **Comparison deltas** — same-calculator comparisons add a `Δ vs baseline` row (`▲ +$758 · +31.6%`) plus a currency-aware bar chart.
- **Journal search & filters** — live search across title/excerpt/tags, category tabs, tag chips with counts, empty state, deep links (`?q=`, `?category=`, `?tag=`), and a 4th article (`extra-loan-payments`).
- **State completeness** — site/app `error.tsx`, `global-error.tsx`, site/app `loading.tsx`, Undo toasts for delete and reset (board + settings), and real currency/locale switching that flows through every calculator, chart, scenario, date and export.
- **Accessibility pass** — contrast tokens retuned to ≥ 4.5:1 in light and dark, heading order fixed, focus trap in modals, labelled controls; audited on all 35 routes × 2 themes with 0 findings (see `docs/SPRINT-2-LOG.md`).
- **Deliverables** — PDF quick start, page ↔ component map, `AGENTS.md`, `design-tokens.json`, README screenshots, Sprint 3 presentation plan draft.

## 4. Folder structure

```
src/
├─ app/
│  ├─ layout.tsx            root layout: fonts, metadata, theme script, ToastProvider, skip link
│  ├─ globals.css           ALL design tokens (light + dark + print) + utilities
│  ├─ not-found.tsx         404
│  ├─ global-error.tsx      root error boundary
│  ├─ (site)/               marketing + calculators (SiteHeader / SiteFooter)
│  │  ├─ page.tsx           Home
│  │  ├─ calculators/       hub + [slug] detail (10)
│  │  ├─ blog/              index (search/filters) + [slug] (4 articles)
│  │  ├─ solutions/, features, pricing, about, contact, faq, legal/
│  │  └─ error.tsx, loading.tsx
│  ├─ (app)/                dashboard shell (sidebar)
│  │  ├─ dashboard/         board, new, scenario detail
│  │  ├─ settings/
│  │  └─ error.tsx, loading.tsx
│  └─ signin, signup, forgot-password
├─ components/
│  ├─ ui/                   17 primitives: button, input(Field), select, card, tabs, badge, table,
│  │                        modal, toast, skeleton, empty-state, charts, logo, icons, theme-toggle, typography
│  ├─ site-header.tsx / site-footer.tsx / app-sidebar.tsx / account-menu.tsx / auth-layout.tsx
│  ├─ calculator-hub.tsx / calculator-workbench.tsx (FieldControl, MoneyField, LineItemsEditor, ResultPanel)
│  ├─ dashboard-client.tsx / new-scenario-client.tsx / scenario-detail-client.tsx
│  ├─ settings-client.tsx / blog-index.tsx / board-preview.tsx / sample-scenario-value.tsx / legal-page.tsx
├─ lib/
│  ├─ engine/calculators.ts       pure engine — 10 calculators + engine formatters
│  ├─ calculators/registry.ts     metadata, fields, defaults, view adapters, copy
│  ├─ prefs.ts + use-prefs.ts     display currency + locale (conversion & Intl formatting)
│  ├─ auth.ts + use-session.ts    demo localStorage session (account menu)
│  ├─ scenarios.ts                types, seed data, localStorage store, undo helpers
│  ├─ csv.ts · delta.ts · blog-filter.ts · utils.ts
├─ content/site.ts          journal (+tags), solutions, features, FAQ, pricing, changelog
└─ fonts/                   Inter + Instrument Serif (OFL 1.1)
tests/                      engine.test.ts (53) · sprint2.test.ts (23)
docs/                       IA · DESIGN_SYSTEM · COMPONENT-MAP · LICENSES · SPRINT-LOG · SPRINT-2-LOG ·
                            PRESENTATION-PLAN · Finboard-Quickstart.pdf · screenshots/
AGENTS.md · design-tokens.json · ARCHITECTURE.md · README.md
```

## 5. Customising

### Brand & colours
1. `src/app/globals.css` — edit the `:root` (light) and `.dark` blocks: `--accent`, `--accent-hover`,
   `--accent-soft`, `--accent-line`, `--bg`, `--ink`, chart tones. Every component, chart and state follows.
   The `@media print` block holds the paper palette.
2. `src/components/ui/logo.tsx` — swap the mark or wordmark text.
3. `src/app/layout.tsx` — `metadata` (title, description, keywords); `src/app/icon.svg` — favicon.
4. Copy: `src/content/site.ts` (journal, solutions, features, FAQ, pricing) and the page files under `src/app/(site)/`.

### Fonts
Replace `src/fonts/Inter-Variable.ttf` / `InstrumentSerif-*.ttf` and the `localFont()` calls in `src/app/layout.tsx`.
The serif is used only through the `--font-display` variable (`font-serif`, `display-xl|lg|md`).

### Calculator defaults & sample data
- Default inputs for every calculator: `defaults` in `src/lib/calculators/registry.ts`.
- Sample board: `SEED_SCENARIOS` and `SAMPLE_WORKSPACE` in `src/lib/scenarios.ts`.
- Storage keys: `finboard.scenarios.v1`, `finboard.prefs.v1`, `finboard.session.v1`, `finboard.theme`.

### Currency & locale
- Amounts are **always stored in USD base**. Display conversion and formatting live in **`src/lib/prefs.ts`**:
  `CURRENCIES` (11 codes + sample rates, units per 1 USD), `LOCALES` (10), `formatDisplayMoney`,
  `formatAmount`, `compactDisplayMoney`, `formatDisplayNumber/Percent/Date`, `prefsPreview`.
- Users switch currency/locale in **Settings** (or call `setPrefs({ currency, locale })`); the registry
  money helpers (`money`, `money2`, `pct1`, `nfmt`) read the active prefs, and components subscribe with
  `usePrefs()`. The Currency Converter always works in its own From/To pair (`moneyMode: "literal"`).
- Replace the rate table in `src/lib/prefs.ts` with your own feed or fixed rates for production.

### Tax tables
- `US_FEDERAL_BRACKETS` and `US_STANDARD_DEDUCTION` in `src/lib/engine/calculators.ts` (2025 US federal data).
- Pass `brackets` / `standardDeduction` to `calcIncomeTax()` for any country or year — the engine is table-agnostic.

### Adding or removing a calculator
1. Add the pure function + types to `src/lib/engine/calculators.ts` (and tests in `tests/engine.test.ts`).
2. Add one entry to `CALCULATORS` in `src/lib/calculators/registry.ts`: `slug`, `name`, `tagline`,
   `category`, `icon`, `fields[]`, `defaults`, `compute(inputs) → CalcView`, plus `formula`, `assumptions`, `faq`, `related`.
   Use the registry `money()` helper inside `compute` — never `$`.
3. That's it — hub card, calculator page, workbench form, new-scenario builder, dashboard card and comparison
   all pick it up automatically (`generateStaticParams` builds the new route).
4. To hide a calculator, remove its entry from `CALCULATORS`.

### Journal
- Posts live in `BLOG_POSTS` in `src/content/site.ts` with `tags[]`, `category`, 4 sections, `keyTakeaways`
  and `relatedCalculator`. The index search/category/tag filter is `src/lib/blog-filter.ts` + `blog-index.tsx`.

### Auth & persistence (demo → production)
- `src/lib/auth.ts` stores a small profile in `finboard.session.v1`; `useSession()` drives the header and
  sidebar account menu and the `/signin` · `/signup` pages. Replace with NextAuth / Clerk / Supabase for real auth.
- `src/lib/scenarios.ts` is the only module that touches scenario storage — swap it for an API later.
- Undo helpers: `restoreScenario(scenario, index)` and `replaceScenarios(list)`.

### Navigation
- Header: `NAV` in `src/components/site-header.tsx`.
- Footer: `COLUMNS` in `src/components/site-footer.tsx`.
- Sidebar: `PRIMARY` / `SECONDARY` in `src/components/app-sidebar.tsx`.

## 6. Deployment

The build output is static (`output: "export"`), so any static host works.

- **GitHub Pages (project site):** `npm run build:pages` → publish `out/` to the `gh-pages` branch (currently as the `/finboard/` folder of the `salary-2027` site).
  `PAGES_BASE_PATH` sets Next's `basePath`/`assetPrefix` and the public asset prefix — change it to `/<repo-name>` (or `/<repo-name>/<folder>`) for a different project site, or leave it unset for a root domain. Add `.nojekyll`.
- **Root domain / Vercel / Netlify:** `npm run build`, publish directory `out`. No base path needed.
- **Trailing slashes:** `trailingSlash: true` is enabled so directory-style hosts serve every route.

## 7. Data, privacy & accessibility

- No backend, no accounts, no analytics, no cookies. Calculations run in the browser from a pure TypeScript
  engine; saved scenarios, preferences and the demo session live in `localStorage` and never leave the device.
- Accessibility: WCAG AA text contrast in both themes (`--muted`, `--faint`, `--warn`, `--danger-ink` tuned),
  one `h1` per page, no skipped heading levels, labelled inputs, accessible control names, skip link,
  `aria-live` results/toasts, visible focus outlines, modal focus trap with Escape + focus restore, roving
  tabindex tabs, `prefers-reduced-motion`. Audited across all routes × light/dark — see `docs/SPRINT-2-LOG.md`.

## 8. Documentation & deliverables

| File | What it covers |
|---|---|
| [`docs/Finboard-Quickstart.pdf`](docs/Finboard-Quickstart.pdf) | 2-page editorial quick start (setup, structure, customise, deploy, verify) |
| [`docs/COMPONENT-MAP.md`](docs/COMPONENT-MAP.md) | Page ↔ component matrix for all 35 routes, inventory, lib modules, state coverage |
| [`AGENTS.md`](AGENTS.md) | AI-ready working guide: conventions, recipes, doesn't, verification checklist |
| [`design-tokens.json`](design-tokens.json) | Machine-readable mirror of the design tokens (light, dark, print) |
| [`docs/PRESENTATION-PLAN.md`](docs/PRESENTATION-PLAN.md) | Sprint 3 presentation kit plan (thumbnail, cover, 8 detail slides, copy deck) |
| [`docs/IA.md`](docs/IA.md) · [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) · [`ARCHITECTURE.md`](ARCHITECTURE.md) · [`docs/LICENSES.md`](docs/LICENSES.md) | IA, design system, architecture, licences |
| [`docs/SPRINT-LOG.md`](docs/SPRINT-LOG.md) · [`docs/SPRINT-2-LOG.md`](docs/SPRINT-2-LOG.md) | Sprint 1 & 2 evidence: tests, a11y audit, verification, deployment |

## 9. Important notices

- Finboard is a **template** with **fictional sample data** (Nora Alvarez / Alvarez Studio). It is not financial advice.
- Tax brackets are 2025 US federal data — verify for your jurisdiction and year before production use.
- Currency rates are **sample data** — replace with a live feed before real conversions.
- Auth pages and the account menu are UI demos (localStorage session); connect your own provider to go live.
- No Figma file is included — the design system ships as code (`globals.css`, components, `design-tokens.json`).

## 10. License

One license per end product. You may modify and deploy commercially; you may not resell or redistribute the
template source as a template or UI kit. Fonts and third-party libraries are under their own licenses — see
[`docs/LICENSES.md`](docs/LICENSES.md).
