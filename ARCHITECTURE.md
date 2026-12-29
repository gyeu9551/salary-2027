# Finboard — Architecture

> **Product name:** Finboard — Finance Calculator & Planning Suite
> **One-line hook:** *Every paycheck, loan and runway on one board.*
> **Blurb (≤ 80 chars):** `10-calculator finance suite with a scenario board — Next.js + Tailwind` (67)
> **Positioning:** the intersection of a complete finance marketing site (Finto-style depth) and a working calculator + scenario dashboard (Finlab / Core-style utility).
> **Sprint:** 2 (UI8 re-application rebuild — see `docs/IA.md` for the 35-route information architecture and `docs/SPRINT-2-LOG.md` for Sprint 2 evidence)

---

## 1. Why "Finboard"

| Candidate | Verdict | Reason |
|---|---|---|
| CalcBoard v2 | rejected | "Calc" narrows it to math widgets; the product is now a planning board. |
| **Finboard** | **chosen** | Short, ownable, says both *finance* and *one board* — the scenario board is the original hook. Pairs with the wordmark `finboard.` and the bar-chart ledger mark. |
| Finlab | rejected | Existing UI8 products use this name. |
| Ledgerly | rejected | Reads as accounting software. |

The name is applied consistently: metadata, wordmark, localStorage keys (`finboard.*`), custom event
(`finboard:scenarios-changed`), CSS animation prefixes (`fb-*`), and the sample workspace (`Alvarez Studio`).

---

## 2. Product concept

**Finboard = 10 calculators + 1 scenario board + a full marketing site, in one Next.js codebase.**

1. **Ten calculators**, each a real working page with inputs, live metrics, charts, a schedule/table and
   the formula + assumptions written out below.
   - Carried over from CalcBoard v1 (4): Take-home pay, Freelance tax, Loan & mortgage, Savings & runway.
   - New in v2 (6): Income tax brackets, VAT & sales tax, Retirement projection, Invoice & quote,
     Currency converter, Compound interest.
2. **The scenario board** — the memorable device ("one board"). Any calculation can be pinned as a named
   scenario; the dashboard stores it in `localStorage`, shows sparklines, lets you open, duplicate, delete,
   and compare up to three scenarios side by side.
3. **The marketing site** — editorial pages (home, features, solutions ×3, pricing, about, contact, FAQ,
   journal ×4, legal ×2) built from real copy and the same design tokens, not filler.

Design direction: **editorial fintech** — warm paper light theme, near-black green-tinted dark theme,
Instrument Serif display + Inter UI with tabular numerals, hairline rules and a single ledger-green
accent. No stock gradients, no blobs, no glossy 3D.

---

## 3. Stack

| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js (App Router, static export) | 16.5.3 |
| UI runtime | React / React DOM | 19.2.0 |
| Language | TypeScript (strict) | 5.7+ |
| Styling | Tailwind CSS 4 (`@theme inline` tokens) | 4.3+ |
| Charts | Hand-written SVG components (no library) | — |
| State | React state + `localStorage` (no backend) | — |
| Tests | Vitest (engine unit tests) | 3.x |
| Fonts | Inter (variable), Instrument Serif — SIL OFL 1.1, self-hosted via `next/font/local` | — |
| Deploy | `next build` → `out/` static export → GitHub Pages | — |

Zero runtime dependencies beyond Next/React. No chart library, no icon package (the 43-icon set is
drawn for this template), no state library, no CSS-in-JS, no date library.

---

## 4. Folder structure

```
finboard/
├─ ARCHITECTURE.md              ← this file
├─ README.md                    ← quick start, customise, deploy, screenshots
├─ AGENTS.md                    ← AI-ready working guide (conventions, recipes)
├─ design-tokens.json           ← machine-readable token mirror
├─ docs/
│  ├─ IA.md                     ← 35-route information architecture + state inventory
│  ├─ DESIGN_SYSTEM.md          ← tokens, type scale, 17 primitives + 16 feature components
│  ├─ COMPONENT-MAP.md          ← page ↔ component matrix
│  ├─ PRESENTATION-PLAN.md      ← Sprint 3 presentation kit design draft
│  ├─ Finboard-Quickstart.pdf   ← 2-page buyer quick start
│  ├─ screenshots/              ← README screenshots
│  ├─ LICENSES.md               ← font / icon / library license map
│  ├─ SPRINT-LOG.md             ← sprint 1 scope, verification evidence
│  └─ SPRINT-2-LOG.md           ← sprint 2 evidence (tests, a11y audit, deploy)
├─ public/                      ← favicon, og image, static assets
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx             ← root layout: fonts, theme script, ToastProvider
│  │  ├─ globals.css            ← ALL design tokens (light + dark) + utilities
│  │  ├─ not-found.tsx          ← 404
│  │  ├─ (site)/                ← marketing + calculators (SiteHeader / SiteFooter)
│  │  │  ├─ page.tsx            ← Home
│  │  │  ├─ calculators/page.tsx             ← calculator hub (search + filter)
│  │  │  ├─ calculators/[slug]/page.tsx      ← 10 calculator pages
│  │  │  ├─ features, solutions, pricing, about, contact, faq, blog, legal …
│  │  ├─ (app)/                 ← dashboard shell (sidebar)
│  │  │  ├─ dashboard/page.tsx
│  │  │  ├─ dashboard/new/page.tsx
│  │  │  ├─ dashboard/scenario/page.tsx
│  │  │  └─ settings/page.tsx
│  │  ├─ signin, signup, forgot-password     ← auth (demo, client-side)
│  ├─ components/
│  │  ├─ ui/                    ← 17 primitives (see DESIGN_SYSTEM.md)
│  │  ├─ account-menu.tsx       ← signed-in account menu (header/sidebar)
│  │  ├─ calculator-hub.tsx     ← hub search/filter client component
│  │  ├─ calculator-workbench.tsx ← inputs ↔ results workbench: FieldControl, MoneyField, LineItemsEditor, ResultPanel (CSV/print)
│  │  ├─ dashboard-client.tsx   ← board: list, compare + delta row, delete/undo, empty/loaded
│  │  ├─ new-scenario-client.tsx
│  │  ├─ scenario-detail-client.tsx ← edit-in-place autosave, duplicate, delete/undo
│  │  ├─ settings-client.tsx    ← theme + currency/locale + reset/undo
│  │  ├─ blog-index.tsx         ← journal search, category tabs, tag chips
│  │  ├─ board-preview.tsx / sample-scenario-value.tsx ← prefs-aware live money
│  │  ├─ site-header.tsx / site-footer.tsx / app-sidebar.tsx / auth-layout.tsx / legal-page.tsx
│  ├─ lib/
│  │  ├─ engine/calculators.ts  ← pure calculation engine (10 calculators) + formatters
│  │  ├─ calculators/registry.ts ← calculator metadata, fields, defaults, view adapters, copy
│  │  ├─ prefs.ts + use-prefs.ts ← display currency + locale (USD base → display conversion, Intl)
│  │  ├─ auth.ts + use-session.ts ← demo localStorage session
│  │  ├─ scenarios.ts           ← scenario types, seed data, localStorage store, undo helpers
│  │  ├─ csv.ts / delta.ts / blog-filter.ts / utils.ts
│  ├─ content/site.ts           ← editorial copy: journal (+tags), solutions, features, FAQ, pricing
│  └─ fonts/                    ← Inter-Variable.ttf, InstrumentSerif-*.ttf + OFL texts
├─ tests/engine.test.ts         ← 53 engine tests
├─ tests/sprint2.test.ts        ← 23 Sprint 2 tests (prefs, registry currency, deltas, CSV, filters, session, undo)
├─ next.config.ts               ← output: export, basePath via PAGES_BASE_PATH
├─ vitest.config.ts
└─ package.json
```

---

## 5. Data flow

```
                ┌──────────────────────────────┐
                │  lib/engine/calculators.ts    │  pure TS functions, 0 deps, tested
                │  calcSalary, calcLoan, …      │
                └──────────────┬───────────────┘
                               │ typed results
                ┌──────────────▼───────────────┐
                │ lib/calculators/registry.ts   │  one entry per calculator:
                │ slug · fields · defaults ·    │  • metadata for hub/cards
                │ compute(inputs) → CalcView    │  • FieldDef[] for the form renderer
                │ metrics · donut · line · bars │  • CalcView adapter (strings + numbers)
                │ table · footnote              │  • formula, assumptions, FAQ, related
                └───────┬──────────────┬────────┘
                        │              │
        ┌───────────────▼───┐   ┌──────▼─────────────────┐
        │ CalculatorWorkbench│   │ summarize()/computeView │
        │ (inputs → results) │   │ dashboard cards, compare │
        └───────┬───────────┘   └──────┬─────────────────┘
                │ "Save to board"       │
        ┌───────▼───────────────────────▼──────┐
        │ lib/scenarios.ts   (localStorage)     │
        │ finboard.scenarios.v1 · STORAGE_EVENT │
        └───────────────────────────────────────┘
```

- **One registry entry powers five surfaces:** hub card, calculator page, workbench form, new-scenario
  builder, dashboard card/comparison. Adding calculator #11 = one engine function + one registry entry + tests.
- **Stored scenarios keep inputs, not results.** Results are recalculated live on every open, so a change to
  an engine function instantly corrects every saved scenario.
- **Conditional fields** (`when: { key, equals }`) let one page host two modes — e.g. Savings & Runway
  switches its entire input set between "growth" and "runway".

### Scenario schema (`localStorage: finboard.scenarios.v1`)

```ts
interface Scenario {
  id: string;            // "seed-…" for samples, "sc-…" for user-created
  name: string;
  calculator: string;    // registry slug
  inputs: Record<string, number | string | InvoiceItem[]>;
  note?: string;
  createdAt: string;     // ISO
  updatedAt: string;     // ISO
}
```

Seed data: four sample scenarios for the fictional workspace *Alvarez Studio* (owner **Nora Alvarez**,
independent product designer): Job offer, Studio mortgage, Studio runway, Retire at 64. They are loaded
on demand ("Load sample board") so the dashboard can demonstrate both the **empty** and **loaded** states.

---

## 6. Rendering & routing model

- **Static export.** Every route is prerendered (`generateStaticParams` for `[slug]` ×10, `[audience]` ×3,
  `/blog/[slug]` ×4). `trailingSlash: true` produces directory `index.html` files that GitHub Pages serves directly.
- **Display prefs (currency + locale).** Engine numbers and saved scenario inputs always stay in **USD base**.
  `src/lib/prefs.ts` holds `CURRENCIES` (11 sample rates) + `LOCALES` (10) and formats on read
  (`formatDisplayMoney`, `formatAmount`, `compactDisplayMoney`, `formatDisplayNumber/Percent/Date`).
  The registry money helpers read `getPrefs()` inside `compute()`; components subscribe with `usePrefs()`
  (custom event `finboard:prefs-changed` + storage event) so a change in Settings re-renders every
  calculator, chart, card and date. Money inputs (`MoneyField`) show the converted value and store
  `convertToUsd(typed)`; the Currency Converter stays in its own From/To pair (`moneyMode: "literal"`).
- **Demo session.** `src/lib/auth.ts` stores a tiny profile under `finboard.session.v1`; `useSession()`
  reacts to `finboard:session-changed`. The header/sidebar `AccountMenu`, `/signin`, `/signup` read/write it.
  No credentials are stored. Replace `auth.ts` with a real provider for production.
- **Export & print.** `ResultPanel` renders an Export CSV button (`lib/csv.ts`: RFC 4180 quoting, CRLF,
  UTF-8 BOM, slugified filename) and a Print button (`window.print()`). `@media print` in `globals.css`
  collapses the app shell, hides `.no-print` chrome, forces the light palette, shows `.print-only` headers
  and releases `.print-reset` table heights.
- **Undo.** `lib/scenarios.ts` exposes pure `insertScenarioAt`, plus `restoreScenario(scenario, index)` and
  `replaceScenarios(list)`; delete and reset toasts carry an `action: { label: "Undo", onClick }`.
- **Base path.** `PAGES_BASE_PATH=/salary-2027/finboard next build` sets Next's `basePath` + `assetPrefix` and exposes
  `NEXT_PUBLIC_BASE_PATH` to `asset()` — so the same source deploys at a project-page URL or a root domain.
  Live: https://gyeu9551.github.io/salary-2027/finboard/ (folder `/finboard/` on the `salary-2027` gh-pages branch;
  the existing `/calcboard-demo/` was not touched).
- **Client components** are used only where interactivity lives: workbench, hub, dashboard, forms, theme
  toggle, header/sidebar. Everything else is a server component rendered to static HTML.
- **Theme.** Inline script in `<head>` sets `.dark` on `<html>` before first paint from `localStorage`
  (`finboard.theme`) or `prefers-color-scheme`; the toggle persists the choice. No flash of wrong theme.
- **Dynamic scenario detail without a server.** `/dashboard/scenario/?id=<id>` is one static page that reads
  `?id=` on the client and looks it up in localStorage — so user-created IDs work under static hosting.

---

## 7. State coverage

| State | Where it is shown |
|---|---|
| Empty | Dashboard with an empty board; hub search with no matches; category filter with no scenarios; journal filters with no matches; scenario not found; invoice with no line items |
| Loading | Dashboard skeleton cards on first read; scenario detail skeleton; site/app `loading.tsx` skeletons; sign-in / sign-up / contact / forgot-password button loading text |
| Error / validation | `error.tsx` (site & app), `global-error.tsx`; modal name validation ("Give the scenario a name"); auth and contact field validation; compare limit toast ("Compare up to 3 scenarios"); unknown scenario state |
| Success | Toast after save / duplicate / delete+**Undo** / reset+**Undo** / load samples / **CSV export** / currency+locale; "Auto-saved" indicator on scenario detail; auth success panels; contact "Message received" |
| Disabled | Compare button until 2 scenarios are selected; reset button when board is empty; submit buttons while loading; read-only workspace fields; remove-line button when one row remains |
| Hover / active / focus | Buttons, cards, nav links, tab strips, chart tooltips (`<title>`), 2px focus ring on every interactive element; modal focus trap + restore |
| Print | `@media print` forces light palette, hides chrome, releases table height, adds print-only document header |

Accessibility (audited Sprint 2 — 0 findings on 35 routes × light/dark + keyboard walk): semantic landmarks,
skip link, `aria-current`, `aria-live` on primary results, result counts and settings preview, `aria-selected`
tabs with arrow-key roving focus, labelled inputs, accessible button names, modal `.role=dialog` with Tab trap
+ ESC + focus restore, account menu `role=menu` with ESC + outside click, `prefers-reduced-motion` global
override, WCAG AA contrast (≥ 4.5:1) in both themes.

---

## 8. Verification

**Sprint 2 (v2.1)** — full evidence in `docs/SPRINT-2-LOG.md`:

- `npm test` → **76 / 76** (53 engine + 23 Sprint 2: prefs conversion/formatting per locale, registry currency,
  deltas, CSV quoting/BOM, journal filter, session, undo ordering).
- `npm run typecheck` → clean. `npm run build:pages` → **38 static pages**, 0 errors.
- Playwright (`verify-sprint2.js`): all 35 routes + scenario detail HTTP 200, one visible `<h1>` each,
  0 horizontal overflow at 1440 px and 390 px on every route, 0 console / page / failed requests; flows verified:
  demo sign-in + account menu + sign out, KRW/EUR/de-DE currency+locale across settings/calculator/hub/dashboard
  incl. USD-base input round trip, CSV download (BOM, header, rows), print emulation (chrome hidden, light
  palette even in dark), scenario edit-in-place + autosave + reload, compare delta row (`▲ +$758 · +31.6%`),
  delete+Undo, reset+Undo, journal search/tags/categories/empty/deep link.
- Accessibility (`a11y.js`): 70 page loads (35 routes × light/dark) → **0 issues** (headings, names, labels,
  duplicate ids, landmarks, SVG labels, contrast); 24/24 keyboard tab stops show a visible outline; modal focus
  trap + ESC + focus return verified.

**Sprint 1 (v2.0)** — `docs/SPRINT-LOG.md`: 53/53 tests, 34 routes HTTP 200, 0 console errors, 0 overflow,
interactions verified (hub search/filter, live recalculation, save → dashboard, load samples, compare,
duplicate, delete, new-scenario builder, 404).

---

## 9. Sprint status

| Area | Sprint 1 | Sprint 2 |
|---|---|---|
| Naming + IA (`docs/IA.md`) | ✅ 34 routes | ✅ 35 routes (+ 4th journal article, tags) |
| Design tokens + components (`docs/DESIGN_SYSTEM.md`) | ✅ 15 components | ✅ 17 primitives + 16 feature components, contrast re-tuned, print palette |
| Engine 10 calculators + tests | ✅ 53 tests | ✅ 76 tests |
| Home, hub, 10 calculator pages | ✅ full | ✅ CSV export + print view, currency/locale-aware |
| Scenario dashboard | ✅ save/open/duplicate/delete/compare | ✅ **delta row**, undo delete / undo reset |
| `/dashboard/new`, `/dashboard/scenario` | ✅ functional | ✅ **edit-in-place autosave**, CSV/print, undo delete |
| `/settings` | ✅ theme + reset | ✅ **currency (11) & locale (10) live switching** + reset undo |
| Auth ×3, legal ×2, marketing, 404 | ✅ content-complete | ✅ **demo session + account menu** (header/sidebar/mobile) |
| Journal | ✅ 3 articles | ✅ 4 articles, **search + category + tag filters**, deep links |
| State completeness | loading/empty/error in components | ✅ site/app `error.tsx`, `global-error.tsx`, `loading.tsx`, undo toasts |
| Accessibility & QA | token contrast, keyboard basics | ✅ full-route audit light+dark 0 findings, modal focus trap, contrast AA |
| Deliverables | README, IA, architecture, design system, license map | ✅ **PDF quick start, COMPONENT-MAP, AGENTS.md, design-tokens.json, README screenshots, PRESENTATION-PLAN draft** |
| Presentation kit (thumbnail, cover, 8 detail images) + UI8 re-application | ⏳ | ⏳ **Sprint 3** (plan drafted in `docs/PRESENTATION-PLAN.md`; not submitted) |
