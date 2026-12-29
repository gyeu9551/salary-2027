# Finboard — Architecture

> **Product name:** Finboard — Finance Calculator & Planning Suite
> **One-line hook:** *Every paycheck, loan and runway on one board.*
> **Blurb (≤ 80 chars):** `10-calculator finance suite with a scenario board — Next.js + Tailwind` (67)
> **Positioning:** the intersection of a complete finance marketing site (Finto-style depth) and a working calculator + scenario dashboard (Finlab / Core-style utility).
> **Sprint:** 1 (UI8 re-application rebuild — see `docs/IA.md` for the 34-route information architecture)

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

Zero runtime dependencies beyond Next/React. No chart library, no icon package (the 40-icon set is
drawn for this template), no state library, no CSS-in-JS.

---

## 4. Folder structure

```
finboard/
├─ ARCHITECTURE.md              ← this file
├─ README.md                    ← quick start, customise, deploy
├─ docs/
│  ├─ IA.md                     ← 34-route information architecture
│  ├─ DESIGN_SYSTEM.md          ← tokens, type scale, 15 components
│  ├─ LICENSES.md               ← font / icon / library license map
│  └─ SPRINT-LOG.md             ← sprint 1 scope, verification evidence, sprint 2 plan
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
│  │  ├─ ui/                    ← 15 reusable primitives (see DESIGN_SYSTEM.md)
│  │  ├─ calculator-hub.tsx     ← hub search/filter client component
│  │  ├─ calculator-workbench.tsx ← inputs ↔ results workbench (used by 10 pages)
│  │  ├─ dashboard-client.tsx   ← board: list, compare, delete, empty/loaded
│  │  ├─ new-scenario-client.tsx
│  │  ├─ scenario-detail-client.tsx
│  │  ├─ settings-client.tsx
│  │  ├─ site-header.tsx / site-footer.tsx / app-sidebar.tsx / auth-layout.tsx / legal-page.tsx
│  ├─ lib/
│  │  ├─ engine/calculators.ts  ← pure calculation engine (10 calculators) + formatters
│  │  ├─ calculators/registry.ts ← calculator metadata, fields, defaults, view adapters, copy
│  │  ├─ scenarios.ts           ← scenario types, seed data, localStorage store
│  │  └─ utils.ts               ← cn(), asset(), BASE_PATH
│  ├─ content/site.ts           ← editorial copy: journal, solutions, features, FAQ, pricing
│  └─ fonts/                    ← Inter-Variable.ttf, InstrumentSerif-*.ttf + OFL texts
├─ tests/engine.test.ts         ← 53 engine tests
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
  `/blog/[slug]` ×3). `trailingSlash: true` produces directory `index.html` files that GitHub Pages serves directly.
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
| Empty | Dashboard with an empty board; hub search with no matches; category filter with no scenarios; scenario not found; invoice with no line items |
| Loading | Dashboard skeleton cards on first read; scenario detail skeleton; sign-in / sign-up / contact / forgot-password button loading text |
| Error / validation | Modal name validation ("Give the scenario a name"); auth and contact field validation; compare limit toast ("Compare up to 3 scenarios"); unknown scenario state |
| Success | Toast after save / duplicate / delete / reset / load samples; auth success panels; contact "Message received"; forgot-password "Check your inbox" |
| Disabled | Compare button until 2 scenarios are selected; reset button when board is empty; submit buttons while loading; read-only workspace fields |
| Hover / active / focus | Buttons, cards, nav links, tab strips, chart tooltips (`<title>`), 2px focus ring on every interactive element |

Accessibility: semantic landmarks, skip link, `aria-current`, `aria-live` on primary results and result
counts, `aria-selected` tabs with arrow-key roving focus, labelled inputs, `aria-modal` dialogs with ESC,
`prefers-reduced-motion` global override, light/dark contrast checked by token pairs.

---

## 8. Verification (Sprint 1)

- `npm test` → **53 / 53** engine tests pass (Vitest): 24 carried over + 29 new across the six new calculators
  and formatters.
- `npm run typecheck` → clean (`tsc --noEmit`).
- `npm run build:pages` → 36 static pages generated (34 routes + 404 + `_not-found`), 0 errors.
- Playwright run against the built export under `/finboard`: all 34 routes HTTP 200 with an `<h1>`, 0 console
  errors, 0 page errors, 0 failed requests (excluding the intentional 404 route), 0 horizontal overflow at
  1440px and 390px, interactions verified (hub search/filter, live recalculation, save → dashboard, load
  samples, compare, duplicate, delete, new-scenario builder, 404).
- Screenshots: `scratch/finboard-verify/*.png` (workspace path) — home light/dark, hub, calculator,
  dashboard empty/loaded/compare/dark, scenario detail, new scenario, 404, mobile ×5.

---

## 9. Sprint status

| Area | Sprint 1 status |
|---|---|
| Naming + 34-route IA (`docs/IA.md`) | ✅ |
| Design tokens (light/dark) + 15 components (`docs/DESIGN_SYSTEM.md`) | ✅ |
| Engine 10 calculators + 53 tests | ✅ |
| Home (editorial, zero gradient/blob) | ✅ full |
| Calculator hub (search, category filter, empty state) | ✅ full |
| Scenario dashboard (save/open/duplicate/delete, compare ≤3, charts, empty/loaded/loading) | ✅ full |
| 10 calculator detail pages (workbench, charts, table, formula, FAQ, related) | ✅ full (built in Sprint 1 via the shared workbench) |
| `/dashboard/new`, `/dashboard/scenario`, `/settings` | ✅ functional |
| Auth ×3, legal ×2, marketing/content pages, 404 | ✅ content-complete pages (real copy, shared components). Sprint 2 deepens flows (account menu, verification steps, print/export, search in journal) |
| README, IA/architecture/design-system docs, license map | ✅ written; buyer PDF quick-start guide planned for Sprint 3 |
| Presentation kit (thumbnail, cover, 8 detail images, full previews) + UI8 re-application | ⏳ Sprint 3 (not started, per brief) |
