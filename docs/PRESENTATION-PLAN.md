# Finboard — Sprint 3 Presentation Kit Plan (design draft)

> **Status:** planning only — no presentation images are produced in Sprint 2. Sprint 3 builds these
> assets from the live build, then packages the ZIP and the single UI8 re-application.
>
> **Sizes below are fixed by UI8's product form (checked 2026-12-29):** Thumbnail **1208 × 840** ·
> Cover **1400 × 600** · Detail **1800 × 1360** (4–8 images) · Full preview (optional) 2112 px wide,
> ≤ 5000 px tall · each file ≤ 4 MB (PNG/JPG).

---

## 1. Rules the kit must respect (from the UI8 rubric)

- **Truthful to the file.** Every screen shown must exist in the shipped build and the live preview.
  Nothing is promised that is not in the ZIP (no Figma file — say "code-first design system" instead).
- **No filler slides.** The rubric demotes feature checklists, "what you get" grids and thank-you
  slides. Every detail image is one big, readable real screen with a short editorial headline.
- **Details must be legible at 1520 px display width.** Prefer a single large screen per slide over
  collages; if a collage is used, keep at most 2–3 device frames and no unreadable thumbnails.
- **One visual system:** warm-paper light theme, near-black green-tinted dark theme, ledger green
  `#0e6a4e` / mint `#5bc79b`, Instrument Serif display, Inter UI, tabular numerals, hairline rules.
  No stock gradients, blobs, glossy 3D, emoji or fake statistics.
- **All copy in English**, consistent product name `Finboard`, hook *"Every paycheck, loan and runway
  on one board."*, sample story *Nora Alvarez / Alvarez Studio*.

---

## 2. Asset list

| # | Asset | Exact size (px) | Format | File name | Notes |
|---|---|---|---|---|---|
| 1 | Thumbnail | **1208 × 840** | PNG | `ui8/thumbnail-1208x840.png` | Card in listings — wordmark + hook + 3 proof points + device mockup + stack badges |
| 2 | Cover | **1400 × 600** | PNG | `ui8/cover-1400x600.png` | Wide banner — wordmark, title, hook, dashboard/dark screen strip, stack badges |
| 3 | Detail 01 | **1800 × 1360** | PNG | `ui8/detail-01-hero.png` | Hero: title + hook + 3 selling points + laptop & phone (real home screen) + badges |
| 4 | Detail 02 | **1800 × 1360** | PNG | `ui8/detail-02-calculators.png` | The 10-calculator hub + one large loan calculator screen |
| 5 | Detail 03 | **1800 × 1360** | PNG | `ui8/detail-03-scenario-board.png` | Dashboard with 3 scenarios compared — delta row, bar chart, cards |
| 6 | Detail 04 | **1800 × 1360** | PNG | `ui8/detail-04-edit-and-export.png` | Scenario detail edit-in-place + CSV/print story |
| 7 | Detail 05 | **1800 × 1360** | PNG | `ui8/detail-05-dark.png` | Dark theme: take-home calculator + dashboard in dark |
| 8 | Detail 06 | **1800 × 1360** | PNG | `ui8/detail-06-currency-locale.png` | Settings (KRW locale) + same calculator in won |
| 9 | Detail 07 | **1800 × 1360** | PNG | `ui8/detail-07-responsive.png` | Mobile (390 px) + tablet (820 px) + desktop frames of real screens |
| 10 | Detail 08 | **1800 × 1360** | PNG | `ui8/detail-08-system-docs.png` | Design system / docs: token swatches, component sheet, PDF + AGENTS.md + tokens JSON |
| 11 | Full preview ×5 (optional) | 2112 × 3200–4800 | PNG/JPG | `ui8/full-01-home.png` … | Long scroll captures: Home · Calculators hub + loan · Dashboard · Scenario detail · Dark |
| 12 | Motion ×3 (optional) | 1280 × 800, 6–10 s | MP4 | `ui8/motion-01-recalculate.mp4` … | Recalculate, theme toggle, save-to-board — screen recording, no voice |

> Every file < 4 MB. Detail images: exactly 8 (the UI8 maximum) so the gallery ends on the
> design-system proof rather than a thank-you slide.

---

## 3. Art direction

- **Canvas:** warm paper `#f6f4ef` with a faint dot grid (14 px, `#cbc5b5` at low opacity) only on
  marketing frames; `#ffffff` cards with 1 px `#e3dfd4` border, 12–16 px radius, soft shadow.
- **Type:** Instrument Serif for every headline (tight tracking, `-0.02em`); Inter for labels/body;
  tabular numerals for any figure that appears in copy (`10`, `35`, `76`).
- **Accent:** ledger green `#0e6a4e` only — small marks, links, a highlight underline, a rule. On dark
  frames use mint `#5bc79b` on `#0b100f`.
- **Layout grid:** 12 columns, 64 px margins on 1800 × 1360; headline block top-left (max 5 columns),
  “device stage” taking the lower ~70% of the frame; small eyebrow label (`01 · CALCULATORS`) above the
  headline; a hairline footer with `finboard.` + page number.
- **Device frames:** flat browser window (rounded 14 px, 1 px `#cbc5b5` border, top bar with 3 dots and
  the route URL like `finboard.app/calculators/loan-mortgage`); phone frame with notchless rounded
  corners for responsive slide. No floating 3D shapes.
- **Badges:** small pill chips `Next.js 16` · `React 19` · `TypeScript` · `Tailwind CSS 4` (and
  `Static export` · `76 tests` where relevant) — top-right or under the headline.
- **Numbers in copy must match the build:** 35 routes (+404), 10 calculators, 17 UI primitives, 16 feature
  components, 76 tests, 11 currencies, 10 locales, 4 journal articles, 43 icons.

---

## 4. Detail slides — composition and copy

### Detail 01 — `detail-01-hero.png` (1800 × 1360)

- **Eyebrow:** `02 · FINANCE CALCULATOR & PLANNING SUITE`
- **Headline (serif, 3 lines):** `Every paycheck, loan` / `and runway on` / `one board.`
- **Sub (1–2 lines):** `Ten working calculators, a scenario board that compares them, and a complete marketing site — one Next.js 16 template.`
- **Stage:** laptop (left, 1180 px wide) showing `/` home light with the live sample board; phone
  (right, 300 px wide, overlapping the laptop edge) showing `/dashboard` loaded state.
- **Proof chips (bottom-left):** `10 calculators` · `35 routes` · `CSV export + print` · `Light + dark` · `WCAG AA`
- **Badges (top-right):** `Next.js 16` `React 19` `TypeScript` `Tailwind CSS 4`

### Detail 02 — `detail-02-calculators.png` (1800 × 1360)

- **Eyebrow:** `01 · CALCULATORS`
- **Headline:** `Ten calculators. One shared engine.`
- **Sub:** `Pay, tax, borrowing, saving and business maths — each with live results, hand-drawn SVG charts, a schedule and the formula written out.`
- **Stage:** left 60%: large `/calculators/loan-mortgage` screen (light) with the donut and amortization table; right 40%: offset `/calculators` hub screen, cropped so 6 cards are readable.
- **Small callouts pointing at real UI:** `Formula + assumptions + FAQ` · `Yearly schedule` · `Hand-drawn SVG charts`
- **Badges:** `10 calculators` `0 chart dependencies` `76 tests`

### Detail 03 — `detail-03-scenario-board.png` (1800 × 1360)

- **Eyebrow:** `02 · THE BOARD`
- **Headline:** `Pin a result. Compare the difference.`
- **Sub:** `Save any calculation as a named scenario, then compare up to three side by side — headline values, deltas vs baseline, and a chart.`
- **Stage:** one large `/dashboard` screen (light), comparison panel open with `Studio mortgage — 30-year fixed` and `Bigger studio loan — 500k`; crop so the **Δ vs baseline `▲ +$758 · +31.6%`** row and the bar chart are the focal point.
- **Small callout:** `Δ vs baseline row` (leader to the delta row) · `Compare up to 3` · `localStorage — no backend`
- **Badges:** `Scenario board` `Delta row` `Export CSV · Print`

### Detail 04 — `detail-04-edit-and-export.png` (1800 × 1360)

- **Eyebrow:** `03 · EDIT, EXPORT, PRINT`
- **Headline:** `Change a number. The plan follows.`
- **Sub:** `Edit a saved scenario in place — it recalculates live, auto-saves, and exports the schedule as CSV or a clean print-ready page.`
- **Stage:** left: `/dashboard/scenario/?id=…` detail screen with the “Edit scenario” panel and `$3,160.34` headline; right, overlapping: the print view (`.print-only` header + amortization table) rendered on white paper, labelled `Print view`.
- **Small callout:** `Auto-saved` pill · `CSV with BOM — opens in Excel`
- **Badges:** `Edit in place` `CSV export` `@media print`

### Detail 05 — `detail-05-dark.png` (1800 × 1360)

- **Eyebrow:** `04 · LIGHT + DARK`
- **Headline:** `A dark theme that is the same system.`
- **Sub:** `One token set, two modes. Every colour, shadow and chart tone has a dark counterpart — applied before first paint.`
- **Stage:** near-black `#0b100f` background; two overlapping dark screens: `/calculators/take-home-pay` (large, left) and `/dashboard` (right, cropped). Small light-mode swatch strip in a corner for contrast.
- **Badges:** `No flash on load` `Same tokens` `Contrast ≥ 4.5:1`
- Keep this slide monochrome-dark; use mint `#5bc79b` accent only.

### Detail 06 — `detail-06-currency-locale.png` (1800 × 1360)

- **Eyebrow:** `05 · CURRENCY & LOCALE`
- **Headline:** `$92,000 or ₩126,960,000 — your call.`
- **Sub:** `Switch display currency (11) and locale (10) in Settings; every calculator, chart, scenario and export re-formats instantly.`
- **Stage:** left: `/settings` region section showing `Display currency: KRW` and the formatting preview `₩12,346 · 1,234,567.89 · December 29, 2026`; right: `/calculators/take-home-pay` with `₩90,624,600` headline and won-prefixed inputs.
- **Honest footnote:** `Sample rate table — swap for a live feed.`
- **Badges:** `11 currencies` `10 locales` `USD base stored`

### Detail 07 — `detail-07-responsive.png` (1800 × 1360)

- **Eyebrow:** `06 · RESPONSIVE`
- **Headline:** `360 px to 1440 px, same product.`
- **Sub:** `Editorial marketing pages, a calculator workbench, a scenario board and an app shell with sidebar — all usable on a phone.`
- **Stage:** phone frame (390 px viewport, home + dashboard side by side, 2 frames), tablet frame (820 px, calculator), desktop window (1440 px, dashboard) arranged on one baseline. All real captures at 2× device scale.
- **Callout:** `0 horizontal overflow at 390 / 1440` (verified).
- **Badges:** `Mobile menu` `Sticky inputs` `Scrollable tables`

### Detail 08 — `detail-08-system-docs.png` (1800 × 1360)

- **Eyebrow:** `07 · SYSTEM & DELIVERABLES`
- **Headline:** `A tokenised system, documented for people and AI.`
- **Sub:** `One CSS token file, 17 UI primitives, 16 feature components, a 2-page PDF quick start, a page ↔ component map, AGENTS.md and design-tokens.json.`
- **Stage:** flat-lay (no device frames): left — token swatch cards (bg/ink/accent light + dark), type specimen (Instrument Serif display + Inter numerals), button/badge/input/modal/toast component strip captured from the real UI; right — the Quick Start PDF pages 1–2 rendered, and the file listing `README.md · AGENTS.md · design-tokens.json · docs/COMPONENT-MAP.md · docs/Finboard-Quickstart.pdf`.
- **Honest note in small type:** `No Figma file — the design system ships as code.`
- **Badges:** `17 UI primitives` `16 components` `76 tests` `PDF quick start` `AGENTS.md`

---

## 5. Thumbnail — `thumbnail-1208x840.png`

```
┌──────────────────────────────────────────────────────────────┐  warm paper + faint dot grid
│ finboard.                                  Next.js 16  React  │  wordmark left, badges right
│                                                              │
│ Every paycheck, loan                                         │  Instrument Serif, ~72 px, ink
│ and runway on one board.                                     │
│                                                              │  Inter 22 px, ink-2
│ 10 working calculators + one scenario board                  │
│                                                              │
│ ┌─ laptop (real / home, light) ─────┐   ┌─ phone (/dashboard) ┐ │
│ │  live sample board · calculator    │   │  compare cards      │ │
│ └────────────────────────────────────┘   └─────────────────────┘ │
│                                                              │
│ 10 calculators · 35 routes · CSV + print · Light + dark      │  small proof line
└──────────────────────────────────────────────────────────────┘
```

- Keep the headline ≥ 64 px so it reads at 400 px card width.
- Only two device frames. No checklist grid.

---

## 6. Cover — `cover-1400x600.png`

- Left 55%: wordmark, serif title `Finboard`, hook line `Every paycheck, loan and runway on one board.`,
  badges `Next.js 16 · React 19 · TypeScript · Tailwind CSS 4`.
- Right 45%: a wide strip of the real dashboard (light) fading into a dark calculator slice — or one
  laptop window of the home page; keep the strip at ≥ 0.6× scale so numerals are readable.
- Background: warm paper `#f6f4ef`, hairline top rule, ledger-green dot after the wordmark only.

---

## 7. Full previews (optional, 2112 px wide) and motion

| # | File | Route / state | Theme | Target height |
|---|---|---|---|---|
| 1 | `full-01-home.png` | `/` full scroll | light | ~4200 |
| 2 | `full-02-calculators.png` | `/calculators/loan-mortgage` full scroll | light | ~4600 |
| 3 | `full-03-dashboard.png` | `/dashboard` with 3 seed scenarios + compare open | light | ~2400 |
| 4 | `full-04-scenario.png` | `/dashboard/scenario/?id=seed-studio-mortgage` | light | ~3000 |
| 5 | `full-05-dark.png` | `/calculators/take-home-pay` + `/dashboard` (montage or 2 files) | dark | ≤ 4800 |

Motion clips (optional, MP4, 1280 × 800, 6–10 s, silent): ① extra payment $200 → $500 recalculating
payoff time; ② light/dark toggle on the calculator; ③ Save to board → appears on dashboard; ④ Settings
currency USD → KRW re-formatting the take-home calculator.

---

## 8. Capture & production workflow (for Sprint 3)

1. **Capture real screens** with Playwright against the built `out/` (or the live URL) at
   `deviceScaleFactor: 2`, viewport 1440 × 1000 (desktop), 820 × 1100 (tablet), 390 × 844 (phone).
   States to script: dashboard seeded with 3 scenarios + compare open; scenario detail edited to 500k;
   settings set to KRW; journal filtered by tag `#freelance`; account menu signed in as demo Nora;
   print media emulation; 404; empty board; loading skeleton.
   Save raw captures to `scratch/finboard-sprint3/raw/`.
2. **Compose** each slide as an HTML/CSS template (same fonts as the product) sized exactly
   1800 × 1360 / 1208 × 840 / 1400 × 600, embedded captures, then render with headless Chromium
   `page.screenshot({ clip })` at 1× (exact pixel size).
3. **Compress** PNGs to < 4 MB (all should land 0.3–1.5 MB); keep exact dimensions after optimisation.
4. **Proof** every image at 1520 px wide: headline + key numbers readable; no clipped UI; no lorem;
   no screen that is not in the ZIP. Check spelling with a dictionary pass.
5. **Name** files as in §2 and upload: Thumbnail → Thumbnail field, Cover → Cover, Detail 01–08 in order.
6. Only after all assets and listing copy (§9) are final: package the ZIP (`finboard/` source without
   `node_modules`, `.next`, `out`; plus `out/` static build and docs), fill the listing, and submit the
   UI8 re-application **once**.

---

## 9. Listing copy deck (draft — verify numbers at submission time)

- **Product name:** Finboard — Finance Calculator & Planning Suite
- **Blurb (≤ 80 chars):** `10-calculator finance suite with a scenario board — Next.js + Tailwind` (67)
- **Highlights (6):**
  1. `10 working calculators on one typed engine — 76 unit tests`
  2. `One scenario board: save, compare up to 3, delta row, CSV export & print`
  3. `35 routes + 404: marketing, 4-article journal, 7 app screens, legal`
  4. `Light + dark themes from one token file · WCAG AA contrast audited`
  5. `11 currencies × 10 locales switched live in Settings`
  6. `AI-Ready docs: AGENTS.md, design-tokens.json, page ↔ component map, PDF quick start`
- **Description skeleton:** what it is (1 paragraph) → what's inside (calculators list, routes count,
  components, states) → tech stack (Next.js 16 App Router static export, React 19, TypeScript,
  Tailwind CSS 4, zero chart dependencies) → customisation (tokens, registry, prefs, content, auth/storage)
  → honest limits (no backend, demo auth, sample tax tables 2025 US federal, static currency rates,
  no Figma file — code-first design system) → licences (Inter & Instrument Serif OFL 1.1; Next/React/
  Tailwind/Vitest MIT) → live preview link.
- **Platforms / formats:** React · HTML/CSS · Tailwind CSS (CSS + TSX source, static export; no Figma).
- **Suggested price:** $49–$59 (launch sale optional).

---

## 10. Final QA checklist (before the single re-application)

- [ ] Sizes exact: 1208 × 840 · 1400 × 600 · 8 × 1800 × 1360 · every file < 4 MB.
- [ ] Every slide shows only screens that exist in the ZIP and on the live preview.
- [ ] No filler slides (no feature checklist / what-you-get grid / thank-you slide).
- [ ] Copy numbers match the build (35 routes, 10 calculators, 17 primitives, 16 components, 76 tests).
- [ ] English only, spelling checked; no mention of Figma as included.
- [ ] Live preview URL, README/PDF/AGENTS/tokens/component map present in the ZIP.
- [ ] Self-scored UI8 rubric (7 areas) all ≥ Good with one line of evidence each.
- [ ] Re-application submitted once — no duplicate submissions.
