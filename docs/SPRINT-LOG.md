# Finboard — Sprint 1 log & evidence

> Sprint 2 evidence lives in [`SPRINT-2-LOG.md`](SPRINT-2-LOG.md) (v2.1: account menu, CSV/print, edit-in-place, compare deltas, journal filters, undo, currency/locale, error/loading states, a11y audit, PDF quick start, AGENTS.md, design-tokens.json).

- **Date:** 2026-12-29
- **Scope:** UI8 re-application rebuild, Sprint 1 (see `downloads/ui8-reapply-analysis-2026-12-29.md`)
- **Outcome:** Sprint 1 complete — build, tests and live deployment verified; UI8 re-application **not** submitted (per brief; only after Sprint 3).

---

## 1. Deliverables

| # | Deliverable | Where |
|---|---|---|
| 1 | New project, separate from salary-2027; existing live demo untouched | `/workspace/finboard/` (source, local git `main`) |
| 2 | Naming + 34-route IA | `ARCHITECTURE.md` §1, `docs/IA.md` |
| 3 | Design system: tokens (light/dark) + 15 components | `src/app/globals.css`, `src/components/ui/*`, `docs/DESIGN_SYSTEM.md` |
| 4 | Calculation engine ×10 + tests | `src/lib/engine/calculators.ts`, `tests/engine.test.ts` — **53/53 passing** |
| 5 | Next.js scaffold + 3 core pages | Home `/`, Calculator hub `/calculators`, Scenario board `/dashboard` — plus all 10 calculator pages, `/dashboard/new`, `/dashboard/scenario`, `/settings`, auth ×3, marketing/journal/legal pages, 404 |
| 6 | Static build + GitHub Pages live deploy | https://gyeu9551.github.io/salary-2027/finboard/ |

## 2. Route inventory (34 + 404)

- Marketing & content 14 · Calculators 11 · App 7 · Legal 2 · System 404 → **37 HTML files exported** (`out/404.html`, `out/404/index.html`, `out/_not-found/index.html` are the 3 extras).
- Full table with purpose/states/data: `docs/IA.md`.

## 3. Engine — 10 calculators, 53 tests

| # | Calculator | Function | Tests |
|---|---|---|---|
| 1 | Take-home pay | `calcSalary` | 4 |
| 2 | Freelance tax | `calcFreelance` | 3 |
| 3 | Loan & mortgage | `calcLoan` | 6 |
| 4 | Savings & runway | `calcSavings`, `calcRunway` | 9 |
| 5 | Income tax brackets | `calcIncomeTax` | 8 (2025 US federal brackets + standard deduction, custom tables) |
| 6 | VAT & sales tax | `calcVat` | 4 |
| 7 | Retirement projection | `calcRetirement` | 4 |
| 8 | Invoice & quote | `calcInvoice` | 4 |
| 9 | Currency converter | `calcCurrency` | 4 |
| 10 | Compound interest | `calcCompound` | 4 |
| — | Formatters | `formatMoney/Number/Percent`, `compactMoney` | 3 |
| | **Total** | | **53** |

Carried over from CalcBoard v1: 24 tests (salary, freelance, loan, savings, runway, format). New: 29.

## 4. Verification evidence

### Local (static export served under the production prefix `/salary-2027/finboard`)

`node scratch/finboard-verify/verify.js` → `scratch/finboard-verify/report.json`

- All **34 routes**: HTTP 200, an `<h1>` present, 0 horizontal overflow at 1440px; mobile (390px) 0 overflow on home, hub, calculator, dashboard.
- **0 page errors · 0 failed requests · 0 console errors** except the intentional 404 route.
- Interactions verified:
  - Home: dark toggle adds `.dark`, persists across reload, light restores.
  - Hub: "Showing 10 of 10" → search "mortgage" → 1 result; nonsense search → empty state; Business tab → 4 cards.
  - Loan calculator: extra payment $200 → $500 changes payoff time 24 yr 2 mo → 19 yr 1 mo; primary payment stays $2,401.86.
  - Save to board → modal validation → toast "Saved to your board"; dashboard empty state on fresh storage; 1 card after save; 5 cards after "Add sample scenarios"; compare 2 scenarios → comparison panel "2 scenarios, side by side"; 4th selection refused with toast "Compare up to 3 scenarios"; scenario detail `/dashboard/scenario/?id=seed-studio-mortgage` → "Studio mortgage — 30-year fixed"; delete → card count 4; new-scenario builder live preview $86,684 → save → dashboard 5 cards; 404 → status 404 + "This page isn't on the board."
- Screenshots (`scratch/finboard-verify/`):
  - `01-home-light.png`, `02-home-dark.png`, `03-hub-light.png`, `04-calculator-loan-light.png`, `05-save-modal.png`, `06-dashboard-empty.png`, `07-dashboard-1-scenario.png`, `08-dashboard-loaded.png`, `09-dashboard-compare.png`, `10-scenario-detail.png`, `11-new-scenario.png`, `12-not-found.png`, `13-mobile-home.png` … `17-mobile-dashboard-loaded.png`, `18-dashboard-dark.png`, `19-calculator-takehome-dark.png`
  - Live: `live-01-home.png`, `live-02-calculator.png`, `live-03-dashboard.png`

### Commands

| Command | Result |
|---|---|
| `npm test` | 53 passed (53) |
| `npx tsc --noEmit` | clean |
| `PAGES_BASE_PATH=/salary-2027/finboard next build` | compiled + type-checked, 36 static pages, 0 errors |

### Live deployment

- URL: **https://gyeu9551.github.io/salary-2027/finboard/**
- Deployed as folder `/finboard/` in `salary-2027` **gh-pages** branch, commit `0538e8b` — no other file in the branch changed.
- HTTP checks: home 200 · hub 200 · loan calculator 200 · invoice calculator 200 · dashboard 200 · dashboard/new 200 · dashboard/scenario 200 · blog article 200 · legal 200 · settings 200 · signin 200 · static chunk 200 · unknown path 404.
- **Existing sites untouched and 200**: `https://gyeu9551.github.io/salary-2027/` (200), `/salary-2027/calcboard-demo/` (200, title still "CalcBoard — 4-in-1 Finance Calculator Widgets"), `/salary-2027/hub/` (200).
- Live browser check (`scratch/finboard-verify/live-check.js`): fonts loaded, client-side navigation home → hub → calculator works, editing loan amount recalculates ($500,000 → $3,160.34), dashboard empty → load sample board → 4 cards, 0 console errors beyond the intentional 404.

### Note on repository

The GitHub connection cannot create a new repository (`Resource not accessible by integration` on `POST user/repos` and GraphQL `createRepository`), so per the brief's "별도 repo 또는 안전 경로" the static build was published under the safe path `/salary-2027/finboard/` on the existing GitHub Pages site. The source is versioned locally at `/workspace/finboard` (git `main`) and mirrored to the `finboard-source` branch of `salary-2027` for durability. **Not a paid hosting or custom domain — 0원.**

## 5. Decisions made (with basis)

- **Name:** Finboard (chosen over CalcBoard v2 / Finlab / Ledgerly) — short, ownable, carries the "one board" hook.
- **Calculator pages implemented in Sprint 1:** the brief asked for 3 pages fully + other routes as skeletons; because all 10 pages share one registry-driven workbench, the 10 calculator pages, scenario builder/detail and settings were made fully functional at little extra cost. Marketing/journal/legal/auth pages are content-complete. This raises Depth/Finish ahead of Sprint 2.
- **Tax data:** 2025 US federal brackets (IRS Rev. Proc. 2024-40) verified against irs.gov and Tax Foundation; standard deduction $15,750 / $31,500 / $23,625 (as amended by OBBBA). Documented as sample data that must be verified.
- **Currency rates:** static editable sample table (units per USD), labelled as sample data (no backend, no live feed).
- **Comparison chart:** bar chart appears only when selected scenarios come from the same calculator; mixed-calculator comparisons show a table + explicit note instead of a misleading chart.
- **Scenario detail route:** `/dashboard/scenario/?id=` (query param) instead of `/dashboard/scenarios/[id]` so user-created IDs work with static export.
- **Fonts:** Inter variable (already in workspace, OFL) + Instrument Serif (fetched from Google Fonts GitHub, OFL); both self-hosted via `next/font/local` — no external font requests at runtime.

## 6. Recommended Sprint 2 scope

1. **Depth polish on the app:** account menu + signed-in state; export/print (CSV + print stylesheet for schedules); scenario edit-in-place from detail; compare "delta" chips (difference row); journal search/tag filter + one more article.
2. **State completeness:** error boundaries (`error.tsx`) for site/app groups, loading UI files, saved-state undo after delete (toast action), settings currency/locale actually switching formatting.
3. **Accessibility & QA pass:** axe audit on every route, keyboard walk-through, contrast verification in both themes, Lighthouse desktop/mobile scores recorded.
4. **Docs for Deliverables:** PDF quick-start guide (1–2 pages), page ↔ component map doc, AGENTS.md + design-tokens.json (AI-Ready), README screenshots.
5. **Optional depth add (if time):** 2–3 more calculators or a "compare scenarios of the same type" quick action on the calculator page; small sample-data "reset tour".
6. **Prepare (not finish) Sprint 3:** outline thumbnail/cover/detail copy and pick key screenshots — presentation kit itself stays in Sprint 3.
