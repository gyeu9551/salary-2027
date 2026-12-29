# AGENTS.md — Finboard

Guide for AI coding agents (and humans) working in this repository. Read this before changing code.
Finboard is a **static-exported Next.js finance calculator & scenario board template** — no backend,
no runtime chart library, no secrets.

## 1. Project at a glance

| | |
|---|---|
| Product | Finboard — Finance Calculator & Planning Suite |
| Hook | *Every paycheck, loan and runway on one board.* |
| Stack | Next.js 16 (App Router, `output: "export"`) · React 19 · TypeScript (strict) · Tailwind CSS 4 (`@theme inline`) |
| Routes | 35 routes + 404 + route-group `error.tsx` / `loading.tsx` (see `docs/COMPONENT-MAP.md`, `docs/IA.md`) |
| Engine | 10 pure calculators in `src/lib/engine/calculators.ts` |
| State | `localStorage` only (`finboard.scenarios.v1`, `finboard.prefs.v1`, `finboard.session.v1`, `finboard.theme`) |
| Tests | Vitest — engine + Sprint 2 logic (`npm test`, 76 tests) |
| Fonts | Inter (variable) + Instrument Serif — SIL OFL 1.1, self-hosted in `src/fonts/` |

## 2. Commands

```bash
npm install            # Node 20.9+ (tested 22.12)
npm run dev            # http://localhost:3000
npm run build          # static export → ./out (root hosting)
npm run build:pages    # static export with basePath /salary-2027/finboard (current GitHub Pages project path)
npm run typecheck      # tsc --noEmit — must be clean
npm test               # vitest run — all tests must pass
```

`PAGES_BASE_PATH` (env) sets `basePath`, `assetPrefix` and `NEXT_PUBLIC_BASE_PATH` in `next.config.ts`.
Leave it unset for root domains/Vercel/Netlify.

## 3. Repository map

```
src/
├─ app/
│  ├─ layout.tsx            root: fonts, metadata, theme pre-paint script, skip link, ToastProvider
│  ├─ globals.css           ALL design tokens (light :root / .dark) + utilities + @media print palette
│  ├─ not-found.tsx         404
│  ├─ global-error.tsx      root error boundary (inline styles)
│  ├─ (site)/               SiteHeader + SiteFooter layout — marketing, journal, calculators, legal
│  │  ├─ page.tsx           Home
│  │  ├─ calculators/       hub + [slug] (generateStaticParams from CALCULATORS)
│  │  ├─ blog/              index + [slug] (generateStaticParams from BLOG_POSTS)
│  │  ├─ solutions/         index + [audience]
│  │  ├─ features, pricing, about, contact, faq, legal/{terms,privacy}
│  │  ├─ error.tsx, loading.tsx
│  ├─ (app)/                AppShell (sidebar) layout — workspace
│  │  ├─ dashboard/         page (board), new/, scenario/ (?id= query detail)
│  │  ├─ settings/          preferences
│  │  └─ error.tsx, loading.tsx
│  └─ signin, signup, forgot-password   standalone AuthLayout demos
├─ components/
│  ├─ ui/                   primitives: button, input(Field), select, card, tabs, badge, table, modal,
│  │                        toast, skeleton, empty-state, charts, logo, icons, theme-toggle, typography
│  ├─ site-header.tsx, site-footer.tsx, app-sidebar.tsx, account-menu.tsx, auth-layout.tsx
│  ├─ calculator-hub.tsx, calculator-workbench.tsx (FieldControl, MoneyField, LineItemsEditor, ResultPanel)
│  ├─ dashboard-client.tsx, new-scenario-client.tsx, scenario-detail-client.tsx, settings-client.tsx
│  ├─ blog-index.tsx, board-preview.tsx, sample-scenario-value.tsx, legal-page.tsx
├─ content/site.ts          editorial copy: BLOG_POSTS (+tags), SOLUTIONS, FEATURES, FAQS, PRICING_TIERS, CHANGELOG
├─ lib/
│  ├─ engine/calculators.ts pure engine + engine formatters
│  ├─ calculators/registry.ts metadata, fields, defaults, compute adapters, copy
│  ├─ prefs.ts + use-prefs.ts display currency + locale (conversion + Intl formatting)
│  ├─ auth.ts + use-session.ts demo localStorage session
│  ├─ scenarios.ts          scenario store + seeds + undo helpers
│  ├─ csv.ts, delta.ts, blog-filter.ts, utils.ts
└─ fonts/
tests/engine.test.ts, tests/sprint2.test.ts
docs/                       IA, DESIGN_SYSTEM, COMPONENT-MAP, LICENSES, SPRINT-LOG, SPRINT-2-LOG, PRESENTATION-PLAN, Finboard-Quickstart.pdf, screenshots/
AGENTS.md, design-tokens.json, ARCHITECTURE.md, README.md
```

## 4. Non-negotiable conventions

1. **Money is stored in USD base.** Every saved scenario input and engine `raw` value is USD. Display
   conversion happens only in formatting:
   - `formatDisplayMoney(usd, {decimals})` — converts to active currency + formats in active locale.
   - `formatAmount(value, currency)` — for amounts already denominated in a currency (currency converter).
   - `compactDisplayMoney(usd)` — chart axes/legends.
   - Money **inputs** show `toDisplayInput(usd)` and store `convertToUsd(typed)` (see `MoneyField`).
   Never hardcode `$` or `toLocaleString("en-US")` in UI code.
2. **Registry `compute(inputs)` returns fully formatted `CalcView`.** Strings in `metrics/table/chart` are
   produced inside `compute` using the `money` / `money2` / `nfmt` / `pct1` helpers — they read
   `getPrefs()` at call time. Any component that renders money strings must call `usePrefs()` so it
   re-renders when Settings change, and any `useMemo` over `compute()` must list `prefs.currency` and
   `prefs.locale` as dependencies.
3. **Server components by default; `"use client"` only where state/effects are needed.** Route files
   under `src/app/**/page.tsx` stay server components (metadata + static content). Interactive screens
   are feature components under `src/components/`.
4. **One token file.** All colours, type sizes, radii and shadows come from CSS variables in
   `src/app/globals.css` (mapped with `@theme inline`). Do not introduce raw hex colours in components
   (the only intentional raw hexes are the light/dark swatches in the Settings theme cards and the
   `global-error.tsx` inline fallback). Use `bg-bg`, `bg-surface`, `bg-card`, `text-ink`, `text-ink-2`,
   `text-muted`, `text-faint`, `text-accent`, `border-line`, `bg-accent-soft`, `text-danger`, etc.
5. **Contrast ≥ 4.5:1** for text in both themes (3:1 for large ≥24px / ≥18.66px bold). `--muted`,
   `--faint`, `--warn` were darkened to pass AA; `--danger-ink` exists for text on `--danger` (light
   white / dark near-black). Check with the a11y script before changing tokens.
6. **Headings:** exactly one visible `<h1>` per page; never skip levels (h1 → h2 → h3). In-page sections
   that sit under a page header use `h2`. `EmptyState` uses a `<p>`, not a heading.
7. **Accessibility requirements:** labelled inputs (label `htmlFor` or `aria-label`), accessible names
   on icon buttons, `aria-live="polite"` on live results/counts/toasts, visible `:focus-visible` outlines
   (global CSS), keyboard-operable modal (focus trap, Escape, focus return — `Modal` already does this),
   roving tabindex in `Tabs`, `prefers-reduced-motion` respected globally.
8. **No new runtime dependencies.** Charts are hand-written SVG (`components/ui/charts.tsx`); icons are
   inline SVG (`components/ui/icons.tsx`, add a path to `paths` to add an icon). Keep `package.json`
   dependencies at `next`, `react`, `react-dom`.
9. **Static export constraints:** no server actions, no dynamic API routes, no `[id]` dynamic segments
   for user-created data — use query params (`/dashboard/scenario/?id=…`) and `generateStaticParams`
   for known slugs. Always use `next/link` and respect `BASE_PATH` (assets via `asset()` if needed).
10. **All UI copy, code comments, docs and sample data are English.** Dialog copy is sentence case;
    buttons are verb-first ("Save scenario", "Export CSV", "Try again"). Keep sample content believable
    (workspace story: **Nora Alvarez / Alvarez Studio**, seed scenarios in `src/lib/scenarios.ts`).

## 5. Recipes

### Add a calculator
1. Write the pure function + result type in `src/lib/engine/calculators.ts` (clamp inputs with the
   existing `num/pct/nonNegative` helpers; return plain numbers).
2. Add unit tests in `tests/engine.test.ts`.
3. Add a `CalculatorDef` entry to `src/lib/calculators/registry.ts` (`CALCULATORS` array):
   `slug, name, shortName, tagline, description, category, icon, fields[], defaults, compute, formula,
   assumptions[], faq[], related[]`.
   - `field.type`: `money` | `number` | `percent` | `select` | `items` (invoice line items).
   - For a money field in a foreign currency set `moneyMode: "literal"` + `currencyKey: "<select key>"`.
   - Use `money()` / `money2()` inside `compute` — never `$`.
4. Done: hub card, `/calculators/<slug>` route, workbench form, new-scenario builder, dashboard card,
   comparison and JSON export all pick it up automatically. If you add/remove a calculator, update
   counts in `docs/IA.md`, `README.md`, home page fact strip and `src/content/site.ts` FAQ.

### Add a journal article
Append to `BLOG_POSTS` in `src/content/site.ts` with a unique `slug` (route is generated), `tags[]`,
4 sections, `keyTakeaways` and `relatedCalculator` (must match a calculator slug). Update route counts
if the total changes.

### Add or change a route
Create `src/app/(site)/…/page.tsx` (site chrome) or `src/app/(app)/…/page.tsx` (sidebar chrome) as a
server component: `export const metadata`, then render a feature component. Add it to `docs/IA.md`
and `docs/COMPONENT-MAP.md`. Static routes with trailing slashes are exported automatically.

### Work with the scenario store / session / prefs
- Scenarios: `src/lib/scenarios.ts` only. Use `upsertScenario`, `deleteScenario` + `restoreScenario`
  (Undo), `replaceScenarios` (undo reset), `loadSampleBoard`. Emit nothing manually — the store writes
  `localStorage` and dispatches `finboard:scenarios-changed`; components listen with
  `window.addEventListener(STORAGE_EVENT, …)`.
- Prefs: `usePrefs()` (React) or `setPrefs/getPrefs` (non-React). Custom event `finboard:prefs-changed`.
- Session: `useSession()` hook; `signIn/signOut` in `src/lib/auth.ts`. This is a **demo** — never store
  passwords; replace with a real provider for production.
- Unknown/missing scenario id → `EmptyState` "Scenario not found".

### Tables: CSV + print
Any `CalcView` with `table` automatically gets **Export CSV** (`lib/csv.ts`: RFC 4180 quoting, UTF-8
BOM, CRLF, slugified filename) and **Print** in `ResultPanel`. Print styles live in the `@media print`
block of `globals.css` (forces the light palette, hides `.no-print` / `.site-header` / `.site-footer` /
`.app-sidebar`, reveals `.print-only`, releases `maxHeight` on `.print-reset`). Mark new chrome with
`no-print`.

### Tests
- `tests/engine.test.ts` — engine maths + engine format helpers (en-US defaults).
- `tests/sprint2.test.ts` — prefs conversion/formatting per locale, registry currency behaviour,
  deltas, CSV, journal filter, session, undo ordering.
- If you add pure logic (formatter, filter, parser), put it in `src/lib/*.ts` (no React/DOM) and test it
  directly. Call `resetPrefs()` in `afterEach` when a test mutates prefs.

## 6. Design tokens (source of truth)

`design-tokens.json` mirrors the token values in `globals.css` for tooling/design handoff. If you edit
one, edit the other and run `npm run typecheck && npm test && npm run build:pages`.

Key tokens: `--bg #f6f4ef / #0b100f` · `--ink #101917 / #eaf0ec` · `--accent #0e6a4e / #5bc79b`
(ledger green / mint) · type scale `2xs 11px → 7xl 76px`, display serif `display-xl/lg/md`
(Instrument Serif) · radii 3/5/8/12/16/pill · container 1200px / prose 720px · 5 chart tones.

Design point of view: **editorial fintech** — warm paper light mode, near-black green-tinted dark mode,
hairline rules, tabular numerals (`tnum`), one accent colour. No gradients, blobs, glossy 3D, emoji.

## 7. Don't

- Don't add a backend, API keys, analytics, cookies or external font/CDN requests.
- Don't store money in the display currency — always USD base in state/storage.
- Don't put `$` in strings or call `toLocaleString` without the active locale.
- Don't change `STORAGE_KEY` values without a migration (existing users' boards live there).
- Don't use raw `<h3>` directly under an `<h1>`; don't remove labels/aria attributes to "clean up".
- Don't modify anything outside `finboard/` unless the task explicitly asks (e.g. the deploy copy of `out/`).
- Don't run `npm install <pkg>` for UI, charts, icons or dates — implement with what's here.

## 8. Verification checklist before handing off

```bash
npm run typecheck      # clean
npm test               # 76 passed
npm run build:pages    # 38 static pages, 0 errors
```

Then (scripts live outside the repo, in `scratch/finboard-verify/` when available):
`verify-sprint2.js` (routes 200, overflow 0 at 1440 & 390, console errors 0, functional flows) and
`a11y.js` (heading order, names, labels, contrast light+dark, keyboard focus, modal trap).
