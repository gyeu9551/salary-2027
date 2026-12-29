# Finboard — Sprint 2 log & evidence (v2.1)

- **Date:** 2026-12-29
- **Scope:** UI8 re-application rebuild, Sprint 2 (depth, state completeness, accessibility QA, deliverables docs)
- **Outcome:** Sprint 2 complete — all features implemented, `tsc --noEmit` clean, **76/76 tests passing**,
  static build 38 pages, accessibility audit **0 findings** across 35 routes × light/dark, live deployment
  updated to `gh-pages` commit `d703816`, existing sites untouched. UI8 re-application **not** submitted
  (per brief; only after Sprint 3).

---

## 1. Features added / improved

| Area | What changed | Where |
|---|---|---|
| **Account menu & demo session** | `localStorage` session (`finboard.session.v1`), `useSession()` hook; header avatar menu (`role=menu`, Escape/outside click, focus return), sidebar variant + guest card, mobile account row; `/signin` one-click "Use the demo account — Nora Alvarez" + valid form sign-in; `/signup` creates session; sign out clears it and returns to guest | `src/lib/auth.ts`, `src/lib/use-session.ts`, `src/components/account-menu.tsx`, `site-header.tsx`, `app-sidebar.tsx`, `signin/page.tsx`, `signup/page.tsx` |
| **CSV export + print view** | `ResultPanel` adds **Export CSV** (RFC 4180 quoting, CRLF, UTF-8 BOM, slugified filename, toast) and **Print** for every `view.table` (amortization, brackets, invoice lines, rates…). `@media print`: collapses app shell, hides `.no-print` chrome, forces the light paper palette even from dark mode, shows `.print-only` document header (title, subtitle, printed date, currency/locale), releases `.print-reset` table height | `src/lib/csv.ts`, `calculator-workbench.tsx`, `globals.css` (`@media print` block), header/footer/sidebar/modal/toast print classes |
| **Scenario detail edit-in-place** | `/dashboard/scenario/?id=…` now edits name, note and every calculator input (`FieldControl`, `LineItemsEditor`); results recompute on each keystroke; autosaves via `upsertScenario` with updated timestamp; "Auto-saved" indicator; Reset to defaults; duplicate; delete + Undo | `src/components/scenario-detail-client.tsx` |
| **Compare delta row** | Same-calculator comparisons add a `Δ vs baseline` row (`▲ +$758 · +31.6%`; currency/percent/months/number-aware, baseline column "first selected"); currency-aware bar chart formatting; different-calculator comparisons unchanged | `src/lib/delta.ts`, `src/components/dashboard-client.tsx` |
| **Journal search & filters** | DIY client index: live search over title/excerpt/category/tags, category tabs, tag chips with counts, result count (`aria-live`), empty state + clear, deep links `?q=`, `?category=`, `?tag=`; all 4 articles carry `tags[]`; new 4th article `extra-loan-payments` (numbers verified against `calcLoan`) | `src/components/blog-index.tsx`, `src/lib/blog-filter.ts`, `src/content/site.ts`, `blog/page.tsx` |
| **Currency & locale switching** | `src/lib/prefs.ts` — 11 currencies (sample rates, KRW/JPY zero-decimal), 10 locales, USD-base store, `formatDisplayMoney` / `formatAmount` / `compactDisplayMoney` / `formatDisplayNumber/Percent/Date`, `prefsPreview`; registry money helpers now currency/locale-aware and `raw` values stay USD; `MoneyField` shows the display currency and stores USD base (draft state while typing); currency converter stays literal in its From/To pair (`moneyMode: "literal"`, `rawCurrency`, donut `currency`); Settings currency/locale selects + live preview + reset; reflects on calculator pages, hub defaults, home sample board, solutions sample, dashboard cards/comparison, scenario detail, dates | `src/lib/prefs.ts`, `src/lib/use-prefs.ts`, `src/lib/calculators/registry.ts`, `calculator-workbench.tsx`, `settings-client.tsx`, `board-preview.tsx`, `sample-scenario-value.tsx`, `dashboard-client.tsx`, `calculator-hub.tsx`, `scenarios.ts` |
| **State completeness** | `(site)/error.tsx`, `(app)/error.tsx`, `global-error.tsx`, `(site)/loading.tsx`, `(app)/loading.tsx`; **Undo** action on toasts (delete scenario, reset board, settings reset) with pure `insertScenarioAt` + `restoreScenario` + `replaceScenarios`; Toast supports `action` + `duration` | `src/app/**/error.tsx|loading.tsx`, `src/components/ui/toast.tsx`, `src/lib/scenarios.ts` |
| **Accessibility fixes** | Contrast tokens retuned to WCAG AA in both themes (`--muted`, `--faint`, `--warn`, new `--danger-ink`); heading order fixed (hub/dashboard cards h2, EmptyState `<p>`, footer h2, auth side panel `<p>`); Modal focus trap + focus restore + stable effect (ref'd `onClose`); mobile overflow fixed (`grid-cols-1`, formula `break-words`, header button wrappers); labelled inputs/dismiss buttons/aria-expanded-aria-controls added | see §3 |
| **Deliverables** | `docs/Finboard-Quickstart.pdf` (2 pages, editorial), `docs/COMPONENT-MAP.md`, `AGENTS.md`, `design-tokens.json`, `docs/PRESENTATION-PLAN.md`, README rewrite with screenshots, docs IA/DESIGN_SYSTEM/ARCHITECTURE/LICENSES updated | `docs/`, repo root |
| **Tests** | New `tests/sprint2.test.ts` — 23 tests: prefs normalization/conversion/formatting per locale, literal amount, registry currency behaviour, deltas, CSV escaping/BOM/filename/schedule export, journal filter/categories/tags, session normalization/initials, undo ordering | `tests/sprint2.test.ts` |

---

## 2. Test & build results

| Command | Result |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **clean** |
| `npm test` | **76 passed (76)** — `tests/engine.test.ts` 53 + `tests/sprint2.test.ts` 23 |
| `npm run build:pages` | **38 static pages**, 0 errors (35 routes + 404 + `_not-found`) |

### Route sweep (`scratch/finboard-verify/verify-sprint2.js` → `sprint2-report.json`)

- **37 route checks** (35 routes + scenario detail with seed id + 404): all HTTP 200, exactly one visible `<h1>`, **0 horizontal overflow at 1440 px**.
- **Mobile 390 px**: all 35 routes + scenario detail → **0 overflow** (`{checked: 36, bad: []}`).
- **0 console errors · 0 page errors · 0 failed requests** (ERR_ABORTED prefetch cancellations excluded).
- 404 route returns 404 with "This page isn't on the board."

### Functional flows verified (same script)

| Flow | Evidence |
|---|---|
| Demo sign-in → account menu | `/signin` demo button → "You're signed in"; header `Account menu — Nora Alvarez`; menu visible with `nora@alvarez.studio`; Escape closes + focus returns; persists after reload; sidebar shows session; Sign out → Sign in link back, menu gone |
| Settings → KRW | Preview `Money ₩12,346 · Number 1,234,567.89`; stored `{currency: "KRW", locale: "en-US"}`; take-home primary `₩90,624,600`; salary input `126960000`; persists after reload; hub + dashboard contain `₩` |
| Locale de-DE + EUR | Preview `12.346 ₩ · 1.234.567,89 · 29. Dezember 2026` → `12.345,67 €`; take-home `60.416 €` |
| Reset to USD · en-US | take-home back to `$65,670` |
| KRW input round trip | typing bonus `13800000` (₩) → primary `₩92,437,092` = exact result for $10,000 base |
| CSV export | download `loan-mortgage-schedule.csv`, BOM present, header `Year,Payment,Principal,Interest,Balance`, 25 rows (extra $200 default), toast "CSV exported · loan-mortgage-schedule.csv · 25 rows"; detail export named `studio-mortgage-30-year-fixed.csv` |
| Print emulation | `.site-header` / `.site-footer` / input panel `display:none`; `.print-only` block visible with title "Loan & Mortgage Calculator"; table `maxHeight: none`, `overflow: visible`; body background `rgb(255,255,255)` in both light and **dark** mode |
| Scenario edit-in-place | `#field-amount` 380000 → 500000: `$2,401.86` → `$3,160.34`; localStorage `inputs.amount = 500000`, `updatedAt` changed; rename → h1 updates; reload keeps `$3,160.34` and `500000` |
| Compare delta | `Δ vs baseline` row: baseline "Baseline — first selected"; second column `▲ +$758 +31.6%` |
| Undo delete / reset | 3 cards → delete → 2 → Undo → 3, order `[seed-studio-mortgage, seed-offer-2026, seed-bigger-loan]`; reset → "Your board is empty" → Undo → 3 cards |
| Journal | 4 articles; search "runway" → 1; tag `#freelance` → 2; + category Borrowing → 0 with empty state; Borrowing only → 1 (`One extra payment: how amortization actually bends`); nonsense query → empty state; deep link `?tag=mortgage` → 1 |
| State files | site/app error + loading + global-error present and compiled |

### Screenshots (workspace)

- Local: `/workspace/scratch/finboard-sprint2/` — `s2-01-home-light.png`, `s2-02-settings-krw.png`, `s2-03-calculator-loan.png`, `s2-04-dashboard-compare-delta.png`, `s2-05-scenario-detail-edit.png`, `s2-06-blog-filter.png`, `s2-07-account-menu.png`, `s2-08-header-signed-out.png`, `s2-09-dashboard-dark.png`, `s2-10-print-view.png`, `s2-11-mobile-home.png`, `s2-12-calculator-tables.png`, `s2-13-hub.png`, `loan-schedule-export.csv`.
- Live: `/workspace/scratch/finboard-verify/live-s2-01-home.png`, `live-s2-02-dashboard.png`, `live-s2-03-calculator-krw.png`.
- README copies: `docs/screenshots/01-home-light.png` … `10-print-view.png`.
- Quickstart preview pages: `scratch/finboard-verify/quickstart-p1.png`, `quickstart-p2.png`.

---

## 3. Accessibility audit (`scratch/finboard-verify/a11y.js` → `a11y-report.json`)

**70 page loads = 35 routes × light + dark** (dashboard seeded with scenarios; scenario detail with a valid `?id=`).

| Check | Result |
|---|---|
| Visible `<h1>` count = 1 | ✅ all 70 |
| Heading order (no skipped levels) | ✅ 0 issues — fixed 2 findings from Sprint 1 audit pass: `/calculators` cards h3→h2, `/dashboard` card titles h3→h2 (+ EmptyState `<p>`, footer h2, auth side panel `<p>` for empty/other states) |
| Accessible name on every visible button/link | ✅ 0 missing |
| Label / aria-label on every input/select/textarea | ✅ 0 missing |
| Duplicate ids | ✅ 0 |
| `<main>` landmark, `html lang=en`, `svg[role=img]` labels, `img alt` | ✅ 0 issues |
| Text contrast ≥ 4.5:1 (3:1 for large) computed from real rendered colours, alpha composited | ✅ 0 issues — after retuning `--muted` `#6b7772→#5a6560`, `--faint` `#96a09c→#66716c`, `--warn` `#a7641a→#8e5213` (light), `--muted` `#7f8d88→#8e9b97`, `--faint` `#5c6965→#7a8783`, new `--danger-ink #1a0805` (dark, white-on-danger was 3.14:1) |
| Keyboard walk on home | 24 tab stops, **0 without a visible focus outline**; first stop = "Skip to content" |
| Modal focus trap (save modal) | 6 consecutive Tab presses stay inside dialog; Escape closes; focus returns to "Save to board" trigger |

**Findings found & fixed during Sprint 2 pass:** heading order ×2 routes (light+dark = 4 page loads), contrast text pairs
(muted/faint/warn light; faint + white-on-danger dark), auth heading order, duplicate-id risk none, modal
focus trap missing + effect re-running on inline `onClose`, mobile overflow on header and calculator
editorial grid (found by route QA, fixed with wrapper spans / `grid-cols-1` / `break-words`).

---

## 4. Deliverables produced

| Deliverable | Path | Notes |
|---|---|---|
| PDF quick start (2 pages) | `docs/Finboard-Quickstart.pdf` | Editorial A4 layout, self-hosted fonts, 354 KB; content: facts, setup commands, folder tree, what ships, six customising entry points, deploy, verify, notices, documentation index. Rendered from HTML via headless Chromium; verified page count 2 and no overlap with footer (pymupdf: content max y 759 / 784 pt vs footer rule 806 pt) |
| Page ↔ component map | `docs/COMPONENT-MAP.md` | 35-route matrix, 17 UI primitives + 16 feature components, lib/hook inventory, "where to change what", state coverage matrix |
| AI-Ready guide | `AGENTS.md` | Conventions (USD base, registry formatting, tokens, heading/contrast rules, static-export limits), recipes (add calculator/article/route, CSV/print, store), don't list, verification checklist |
| Design tokens JSON | `design-tokens.json` | Light/dark/print colour scales, typography, radius, shadows, layout, motion, component specs — mirrors `globals.css` |
| Presentation plan (draft only) | `docs/PRESENTATION-PLAN.md` | Thumbnail 1208×840, cover 1400×600, detail 1800×1360 ×8 slide-by-slide composition + exact copy, full preview/motion plan, capture workflow, listing copy deck (blurb 67 chars, 6 highlights), final QA checklist |
| README | `README.md` | Rewritten: screenshots (10), Sprint 2 highlights, updated routes 35/tests 76, folder structure, currency/locale & auth customising, docs table |
| Docs updated | `docs/IA.md`, `docs/DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `docs/LICENSES.md`, `docs/SPRINT-LOG.md` pointer | 35 routes, state inventory, token values, print palette, component inventory, sprint status |

---

## 5. Deployment & live verification

- **Build:** `npm run build:pages` → `out/` (38 HTML, basePath `/salary-2027/finboard`).
- **Deploy:** `/workspace/scratch/salary-2027-ghpages` (branch `gh-pages`), old `finboard/` replaced with new
  `out/`, commit **`d703816`** — 257 files changed, **0 files outside `finboard/`** — pushed to
  `origin gh-pages`. (Previous Sprint 1 commit `0538e8b`.)
- **Live URL:** https://gyeu9551.github.io/salary-2027/finboard/
- **HTTP checks (`live-check-sprint2.js` → `live-sprint2-report.json`):** `/` 200 · `/calculators/` 200 ·
  `/calculators/loan-mortgage/` 200 · `/calculators/currency-converter/` 200 · `/blog/` 200 ·
  `/blog/extra-loan-payments/` 200 · `/dashboard/` 200 · `/dashboard/new/` 200 · `/dashboard/scenario/` 200 ·
  `/settings/` 200 · `/signin/` 200 · `/legal/privacy/` 200 · unknown path **404**.
- **Existing sites untouched (all 200):**
  - `https://gyeu9551.github.io/salary-2027/` — 200, title "2027 연봉 실수령액 계산기 | 4대보험·소득세 반영"
  - `https://gyeu9551.github.io/salary-2027/calcboard-demo/` — 200, title "CalcBoard — 4-in-1 Finance Calculator Widgets (HTML/CSS/JS)" (unchanged)
  - `https://gyeu9551.github.io/salary-2027/hub/` — 200, title "스펙노트(@specnotekr) | 무료 계산기 · 가전 비교 · 머니/IT 팁 모음"
- **Live browser walk (Playwright):** fonts loaded · home h1 "Every paycheck, loan and runway on one board." ·
  demo sign-in → account menu present · Settings KRW → take-home `₩90,624,600` · dashboard sample board
  4 cards · mixed-calculator comparison shows the "Different calculators" note · delete+undo 3→4 ·
  journal search "loan" → 1 article · scenario detail edit amount 500000 → `$3,160.34` stored ·
  **0 console errors · 0 page errors**. Test data cleared from localStorage afterwards.
- **Source mirror:** `finboard` local `main` commit **`ba6e753`** pushed to `salary-2027` branch `finboard-source` (fast-forward from `45fe03d`).

---

## 6. Decisions made (with basis)

- **Currency conversion lives in the formatting layer, not the engine.** Engine results and stored inputs stay
  in USD base (existing scenarios, tests and comparisons remain valid); `prefs.ts` converts on display and
  `MoneyField` converts typed values back. The Currency Converter is the one calculator whose amounts are
  already in a chosen currency, so it is marked literal (`moneyMode: "literal"`, `rawCurrency`).
- **Prefs as a tiny module store + custom event** (same pattern as the scenario store) rather than React
  context: the registry's `compute()` is a plain function called during render, so synchronous reads of the
  active prefs keep the engine/view-model boundary intact; components subscribe with `usePrefs()`.
- **Client-side Journal filter** (`blog-index.tsx`) instead of server search: static export has no server;
  this keeps the index a single HTML route with `?q=` / `?category=` / `?tag=` deep links.
- **Diff-based delta row**: only for same-calculator comparisons (like the bar chart) — mixing different
  headline units would be misleading; baseline = first selected scenario, labelled explicitly.
- **Undo over "cannot be undone" copy**: delete/reset modals now say "You can undo right after" and the
  toast keeps the action for 8s; scenario restored at its original index via pure `insertScenarioAt`.
- **Print forces the light palette** in CSS even when dark mode is active (white paper), keeps hairline
  borders and tabular numerals; the print-only header records title, note, date, currency and locale.
- **4th journal article** added with figures computed from `calcLoan` ($300k 6.5% 30y: payment $1,896.20,
  +$200 → 277 months, $103,449 saved; +$500 → 210 months, $179,759 saved) so the content stays truthful.
- **No new dependencies** (no axe-core, no date library): the accessibility and functional audits are
  hand-written Playwright checks run from `scratch/finboard-verify/` (outside the template repo).
- **PDF without extra tooling**: composed as HTML/CSS and printed with headless Chromium; verified with
  PyMuPDF (2 pages, no footer overlap).

---

## 7. Sprint 3 readiness

Sprint 3 can start immediately: the build is stable, all copy/numbers are final (35 routes, 10 calculators,
17 primitives, 16 feature components, 76 tests), the presentation plan fixes exact sizes and copy for
thumbnail/cover/8 detail slides, and the capture workflow (Playwright → HTML compose → PNG) is proven by
the Quickstart PDF pipeline. Remaining work is Sprint 3 only: produce the 8 detail images + thumbnail +
cover (+ optional full previews/motion), package the ZIP, fill the UI8 listing, self-score the rubric,
and submit the re-application **once**.
