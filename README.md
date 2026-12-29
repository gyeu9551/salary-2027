# Finboard — Finance Calculator & Planning Suite

**Every paycheck, loan and runway on one board.**

A complete, production-ready finance template: **10 working calculators**, a **scenario board** that saves
your results in the browser, an editorial marketing site and a tokenised design system.
Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4**, exported as a fully static site.

- Live preview: https://gyeu9551.github.io/salary-2027/finboard/
- 34 routes (+ 404) · 15 reusable components · 53 engine unit tests · 0 chart dependencies
- Light + dark themes · responsive from 360px · accessibility built in

---

## 1. Requirements

- **Node.js 20.9 or newer** (tested on Node 22.12)
- npm 10+ (or pnpm / yarn / bun — scripts are plain `next` / `vitest` commands)

## 2. Quick start

```bash
npm install        # install dependencies
npm run dev        # http://localhost:3000
npm run build      # static export → ./out
npm run build:pages # static export with basePath /salary-2027/finboard (current GitHub Pages project site)
npm run typecheck  # tsc --noEmit
npm test           # 53 engine unit tests (Vitest)
```

`npm run build` writes a fully static site to `out/` — open it with any static server
(`npx serve out`) or upload it to any host.

## 3. What is inside

| Area | Routes | Notes |
|---|---|---|
| Home | `/` | Editorial hero with a live sample board (computed by the engine), calculator index, 3-step story, features, journal teaser |
| Calculator hub | `/calculators` | Search + category filter + empty state |
| Calculators | `/calculators/[slug]` ×10 | Take-home pay · Freelance tax · Loan & mortgage · Savings & runway · Income tax brackets · VAT & sales tax · Retirement projection · Invoice & quote · Currency converter · Compound interest |
| Dashboard | `/dashboard` | Scenario board: open, duplicate, delete, compare up to 3, empty/loading/loaded states |
| Scenario builder & detail | `/dashboard/new`, `/dashboard/scenario?id=` | Compose a scenario, or see one saved scenario with full results |
| Settings | `/settings` | Theme, workspace profile (sample), local data reset, rate-table notes |
| Auth (demo) | `/signin`, `/signup`, `/forgot-password` | Client-side validation, loading and success states — no backend |
| Marketing & journal | `/features`, `/solutions` ×4, `/pricing`, `/about`, `/contact`, `/faq`, `/blog` ×4 | Real copy, shared components |
| Legal | `/legal/terms`, `/legal/privacy` | Terms + privacy |
| System | 404 | `src/app/not-found.tsx` |

Full route-by-route IA: [`docs/IA.md`](docs/IA.md) · Architecture: [`ARCHITECTURE.md`](ARCHITECTURE.md) · Design system: [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) · Licenses: [`docs/LICENSES.md`](docs/LICENSES.md)

## 4. Folder structure

```
src/
├─ app/
│  ├─ layout.tsx            root layout: fonts, theme script, ToastProvider
│  ├─ globals.css           ALL design tokens (light + dark) + utilities
│  ├─ not-found.tsx         404
│  ├─ (site)/               marketing + calculators (SiteHeader / SiteFooter)
│  │  ├─ page.tsx           Home
│  │  ├─ calculators/       hub + [slug] detail (10)
│  │  └─ features, solutions, pricing, about, contact, faq, blog, legal
│  ├─ (app)/                dashboard shell (sidebar)
│  │  ├─ dashboard/         board, new, scenario detail
│  │  └─ settings/
│  └─ signin, signup, forgot-password
├─ components/
│  ├─ ui/                   15 primitives: button, input, select, card, tabs, badge,
│  │                        table, modal, toast, skeleton, empty-state, charts, …
│  ├─ site-header.tsx / site-footer.tsx / app-sidebar.tsx
│  ├─ calculator-hub.tsx / calculator-workbench.tsx
│  ├─ dashboard-client.tsx / new-scenario-client.tsx / scenario-detail-client.tsx
│  └─ settings-client.tsx / auth-layout.tsx / legal-page.tsx
├─ lib/
│  ├─ engine/calculators.ts       pure engine — 10 calculators + formatters
│  ├─ calculators/registry.ts     metadata, fields, defaults, view adapters, copy
│  ├─ scenarios.ts                types, seed data, localStorage store
│  └─ utils.ts
├─ content/site.ts          journal, solutions, features, FAQ, pricing copy
└─ fonts/                   Inter + Instrument Serif (OFL 1.1)
tests/engine.test.ts        Vitest suite (53 tests)
```

## 5. Customising

### Brand & colours
1. `src/app/globals.css` — edit the `:root` (light) and `.dark` blocks: `--accent`, `--accent-hover`,
   `--accent-soft`, `--accent-line`, `--bg`, `--ink`, chart tones. Every component, chart and state follows.
2. `src/components/ui/logo.tsx` — swap the mark or wordmark text.
3. `src/app/layout.tsx` — `metadata` (title, description, keywords); `src/app/icon.svg` — favicon.
4. Copy: `src/content/site.ts` (journal, solutions, features, FAQ, pricing) and the page files under `src/app/(site)/`.

### Fonts
Replace `src/fonts/Inter-Variable.ttf` / `InstrumentSerif-*.ttf` and the `localFont()` calls in `src/app/layout.tsx`.
The serif is used only through the `--font-display` variable (`font-serif`, `display-xl|lg|md`).

### Calculator defaults & sample data
- Default inputs for every calculator: `defaults` in `src/lib/calculators/registry.ts`.
- Sample board: `SEED_SCENARIOS` and `SAMPLE_WORKSPACE` in `src/lib/scenarios.ts`.
- Storage keys: `finboard.scenarios.v1`, `finboard.theme` (`src/lib/scenarios.ts`, `theme-toggle.tsx`).

### Currency & locale
- Every money format goes through `formatMoney(value, { currency, locale })` in `src/lib/engine/calculators.ts`.
  Change the default `USD`/`en-US` in the registry helpers (`money`, `money2`) for a single place to switch.
- Currency list + sample rates: `CURRENCIES` / `CURRENCY_SAMPLE_RATES` in `src/lib/calculators/registry.ts`.

### Tax tables
- `US_FEDERAL_BRACKETS` and `US_STANDARD_DEDUCTION` in `src/lib/engine/calculators.ts` (2025 US federal data).
- Pass `brackets` / `standardDeduction` to `calcIncomeTax()` for any country or year — the engine is table-agnostic.

### Adding or removing a calculator
1. Add the pure function + types to `src/lib/engine/calculators.ts` (and tests in `tests/engine.test.ts`).
2. Add one entry to `CALCULATORS` in `src/lib/calculators/registry.ts`: `slug`, `name`, `tagline`,
   `category`, `icon`, `fields[]`, `defaults`, `compute(inputs) → CalcView`, plus `formula`, `assumptions`, `faq`, `related`.
3. That's it — hub card, calculator page, workbench form, new-scenario builder, dashboard card and comparison
   all pick it up automatically (`generateStaticParams` builds the new route).
4. To hide a calculator, remove its entry from `CALCULATORS`.

### Navigation
- Header: `NAV` in `src/components/site-header.tsx`.
- Footer: `COLUMNS` in `src/components/site-footer.tsx`.
- Sidebar: `PRIMARY` / `SECONDARY` in `src/components/app-sidebar.tsx`.

## 6. Deployment

The build output is static (`output: "export"`), so any static host works.

- **GitHub Pages (project site):** `npm run build:pages` → publish `out/` to the `gh-pages` branch (currently as the `/finboard/` folder of the `salary-2027` site).
  `PAGES_BASE_PATH` sets Next's `basePath`/`assetPrefix` and the public asset prefix — change it to `/<repo-name>` (or `/<repo-name>/<folder>`) for a different project site, or leave it unset for a root domain.
- **Root domain / Vercel / Netlify:** `npm run build`, publish directory `out`. No base path needed.
- **Trailing slashes:** `trailingSlash: true` is enabled so directory-style hosts serve every route.

## 7. Data & privacy

No backend, no accounts, no analytics. Calculations run in the browser from a pure TypeScript engine; saved
scenarios live in `localStorage` (`finboard.scenarios.v1`) and never leave the device.

## 8. Important notices

- Finboard is a **template** with **fictional sample data** (Nora Alvarez / Alvarez Studio). It is not financial advice.
- Tax brackets are 2025 US federal data — verify for your jurisdiction and year before production use.
- Currency rates are **sample data** — replace with a live feed before real conversions.
- Auth pages are UI demos; connect your own provider (NextAuth, Clerk, Supabase, …) to go live.

## 9. License

One license per end product. You may modify and deploy commercially; you may not resell or redistribute the
template source as a template or UI kit. Fonts and third-party libraries are under their own licenses — see
[`docs/LICENSES.md`](docs/LICENSES.md).
