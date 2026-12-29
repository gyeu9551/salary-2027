# Finboard — Design System

Everything visual is driven by **one token file**: `src/app/globals.css`.
Raw values live as CSS custom properties on `:root` (light) and `.dark` (dark); Tailwind 4's
`@theme inline` maps them to utilities (`bg-bg`, `text-ink`, `border-line`, `text-accent`, `font-serif` …).
Re-skinning Finboard = editing this one file.

Design point of view: **editorial fintech** — warm paper, ink, hairline rules, one ledger-green accent,
serif display against a tabular-numeral UI, quiet motion. No stock gradients, no background blobs, no gloss.

---

## 1. Colour tokens

| Token | Role | Light | Dark |
|---|---|---|---|
| `--bg` | Page background | `#f6f4ef` warm paper | `#0b100f` |
| `--surface` | Raised panel / subtle band | `#fcfbf8` | `#101715` |
| `--card` | Cards, inputs, dialogs | `#ffffff` | `#131c1a` |
| `--overlay` | Modal scrim | `rgba(16,25,23,.42)` | `rgba(0,0,0,.62)` |
| `--ink` | Primary text | `#101917` | `#eaf0ec` |
| `--ink-2` | Secondary text | `#3d4a46` | `#b7c3bf` |
| `--muted` | Muted text, labels | `#6b7772` | `#7f8d88` |
| `--faint` | Tertiary / placeholders | `#96a09c` | `#5c6965` |
| `--line` | Hairline borders | `#e3dfd4` | `#212d2a` |
| `--line-strong` | Emphasised borders | `#cbc5b5` | `#2f3f3b` |
| `--accent` | Ledger green (primary action, links, focus) | `#0e6a4e` | `#5bc79b` |
| `--accent-hover` | Accent hover | `#0b5a42` | `#74d3ac` |
| `--accent-ink` | Text on accent | `#ffffff` | `#06150f` |
| `--accent-soft` | Tinted surfaces (badges, icon tiles) | `#e2efe9` | `#12261f` |
| `--accent-line` | Accent-tinted border | `#bcd8cb` | `#1f4638` |
| `--positive` / `-soft` | Success | `#17795a` / `#e2f1ea` | `#5bc79b` / `#12261f` |
| `--danger` / `-soft` | Destructive / errors | `#b23f2e` / `#f7e6e2` | `#e0715c` / `#2c1713` |
| `--warn` / `-soft` | Warnings | `#a7641a` / `#f8ecd9` | `#d9a44c` / `#2a2011` |
| `--focus-ring` | 2px ring colour | `rgba(14,106,78,.35)` | `rgba(91,199,155,.38)` |

### Data-visualisation palette (5 tones, fixed order for colour-blind safety)

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--chart-1` | `#0e6a4e` | `#5bc79b` | Primary series / take-home / net |
| `--chart-2` | `#4f6d8f` | `#7f9ab0` | Second series / retired / contributions |
| `--chart-3` | `#c58a2b` | `#d9a44c` | Tax / interest / burn |
| `--chart-4` | `#b56a52` | `#c98064` | Social contributions / expenses |
| `--chart-5` | `#7d6b9e` | `#9c8bc2` | Reserve |
| `--chart-grid` | `#e7e3d9` | `#1d2926` | Grid lines |
| `--chart-track` | `#edeae1` | `#1a2422` | Donut track / bar track |

---

## 2. Typography

| Token | Font | Size | Use |
|---|---|---|---|
| `display-xl` | Instrument Serif 400 | `clamp(2.75rem, 6.4vw, 5rem)` / 0.98 | Home hero only |
| `display-lg` | Instrument Serif 400 | `clamp(2.125rem, 4.2vw, 3.375rem)` / 1.02 | Page titles |
| `display-md` | Instrument Serif 400 | `clamp(1.625rem, 2.8vw, 2.375rem)` / 1.08 | Section headings, scenario titles |
| `eyebrow` | Inter 600, 11px, 0.14em, uppercase | — | Section labels, metric labels |
| body (`text-base`) | Inter 400 | 15px / 1.6 | Paragraphs |
| `text-sm` | Inter 400/500 | 13px | Secondary copy, tables, form labels |
| `text-lg` | Inter 400 | 17px | Lead copy |
| metric (`text-4xl`/`5xl`) | Inter 600 + `.tnum` | 38 / 50px | Headline result on calculator pages |
| `tnum` utility | Inter, `font-variant-numeric: tabular-nums lining-nums` | — | Every number that aligns or changes live |

- **Display:** Instrument Serif (Regular + Italic) — SIL OFL 1.1.
- **UI:** Inter variable — SIL OFL 1.1.
- **Code / formulas:** system monospace stack.
- Headings use `text-wrap: balance`; paragraphs `text-wrap: pretty`; tracking tightens with size (−0.012 to −0.02em).

---

## 3. Space, layout, radius, shadow

| Token | Value |
|---|---|
| Base grid | 4px (Tailwind spacing scale) |
| Container | `--container-page: 1200px`, padding 20px → 32px (md) → 40px (xl) |
| Prose | `--container-prose: 720px` |
| Section rhythm | `py-20` / `lg:py-24` on marketing sections (80 / 96px) |
| Sidebar | 248px fixed (`md:grid-cols-[248px_minmax(0,1fr)]`) |
| Radius | xs 3 · sm 5 · md 8 · lg 12 · xl 16 · pill 999 (cards use `lg`, inputs/buttons `md`, badges `pill`) |
| Shadow xs | `0 1px 1px rgba(16,25,23,.04)` — resting cards |
| Shadow sm | `0 1px 2px …, 0 1px 1px …` — buttons, dialogs (light) |
| Shadow md | `0 6px 20px -8px …, 0 1px 2px …` — hover lift, toasts |
| Shadow lg | `0 24px 60px -24px …` — modal panel |
| Motion | 150–250ms ease; card lift `-translate-y-0.5`; fade/scale keyframes `fb-*`; all disabled under `prefers-reduced-motion` |

**Breakpoints:** base 360 → `sm` 640 → `md` 768 → `lg` 1024 → `xl` 1280. Verified at 390 / 768 / 1440.

---

## 4. Component library — 15 reusable components

All in `src/components/ui/` unless noted. Every interactive element has hover, focus-visible, and disabled states.

| # | Component | File | Variants / props | Notes |
|---|---|---|---|---|
| 1 | **Button** | `button.tsx` | `primary · secondary · outline · ghost · danger · link` × `sm · md · lg · icon`; `buttonClasses()` for `<Link>` | 8px radius, focus ring, disabled 45% |
| 2 | **Input + Field** | `input.tsx` | text / number / password / search; `prefix` ($), `suffix` (%), `invalid`; `Field` wraps label + hint + error (`role="alert"`) | Tabular numerals, red border on invalid |
| 3 | **Select** | `select.tsx` | native `<select>` with `options[{value,label}]`, custom chevron | Keyboard accessible, matches Input height |
| 4 | **Card** | `card.tsx` | `Card · CardHeader · CardTitle · CardDescription · CardContent · CardFooter` | `surface-card` utility (card bg + line border + lg radius + xs shadow) |
| 5 | **Tabs** | `tabs.tsx` | segmented strip, `items[{value,label,count}]`, `sm/md`, arrow-key roving focus, `aria-selected` | Used for hub categories, dashboard filters |
| 6 | **Badge** | `badge.tsx` | `neutral · accent · positive · warn · danger · outline` | Pill, 11px, used for categories, status, plan |
| 7 | **DataTable** | `table.tsx` | `columns`, `rows`, `right[]` alignment, `caption`, `dense`, `maxHeight` (sticky header) | Amortization, tax brackets, invoices, currency rates, compare |
| 8 | **Modal** | `modal.tsx` | open/onClose, title, description, footer, width; ESC close, scrim click close, scroll lock, `aria-modal` | Save scenario, delete / reset confirmations |
| 9 | **Toast** | `toast.tsx` | `ToastProvider` + `useToast()` → `{title, description, tone}`; auto-dismiss 4.2s; `aria-live="polite"`; max 3 | Save / duplicate / delete / reset / limit warnings |
| 10 | **Skeleton** | `skeleton.tsx` | `Skeleton`, `SkeletonText(lines)`, `SkeletonCard` | Shimmer animation; dashboard loading, detail loading |
| 11 | **EmptyState** | `empty-state.tsx` | icon, title, description, action slot | Empty board, no search results, filtered empty, scenario not found |
| 12 | **Charts** | `charts.tsx` | `DonutChart` (segments, centre label/value, legend with %), `LineChart` (multi-series, area fill 7%, dashed second series, ticks, legend), `BarChart` (horizontal bars + captions), `Sparkline` | Pure SVG, no deps, `var(--chart-N)`, `<title>` tooltips, `role="img"` |
| 13 | **App sidebar** | `../app-sidebar.tsx` | `AppSidebar` + `AppShell` | Desktop sticky 248px; mobile top bar + drawer |
| 14 | **Site header** | `../site-header.tsx` | sticky, blurred paper, active nav via `usePathname`, mobile menu, theme toggle, Sign in, Open dashboard | Client component |
| 15 | **Site footer** | `../site-footer.tsx` | brand column + 4 link columns + stack line | Server component |

**Supporting primitives (bonus, not counted):** `Logo / LogoMark` (`logo.tsx`), `ThemeToggle` + `themeScript`
(`theme-toggle.tsx`), `PageHeader · SectionHeading · Stat · Note` (`typography.tsx`), `Icon` set of 41 stroke icons
(`icons.tsx`), `AuthLayout` (`auth-layout.tsx`), `LegalPage` (`legal-page.tsx`).

**Domain components** (not in the 15): `CalculatorHub`, `CalculatorWorkbench` (exports `FieldControl`,
`LineItemsEditor`, `ResultPanel`), `DashboardClient`, `NewScenarioClient`, `ScenarioDetailClient`, `SettingsClient`.

---

## 5. Token → utility cheat sheet

```
bg-bg  bg-surface  bg-card  bg-accent  bg-accent-soft  bg-positive-soft  bg-danger-soft  bg-warn-soft
text-ink  text-ink-2  text-muted  text-faint  text-accent  text-accent-ink  text-positive  text-danger  text-warn
border-line  border-line-strong  border-accent-line  border-danger
font-sans  font-serif  font-mono
rounded-xs|sm|md|lg|xl|pill · shadow-xs|sm|md|lg
container-page · display-xl|lg|md · eyebrow · tnum · hairline · surface-card · dot-grid · no-scrollbar
```

---

## 6. Accessibility & quality rules

- **Contrast:** ink `#101917` on paper `#f6f4ef` ≈ 15:1; muted `#6b7772` on paper ≈ 4.9:1; accent `#0e6a4e` on white ≈ 6.3:1; dark ink `#eaf0ec` on `#0b100f` ≈ 15:1.
- **Focus:** 2px accent outline with 2px offset on all interactive elements (`:focus-visible`), plus ring on inputs/cards.
- **Semantics:** one `<h1>` per page, landmarks (`header`, `main#main`, `nav`, `footer`), skip link, breadcrumbs with `aria-label`.
- **Live regions:** primary calculator result (`aria-live="polite"`), hub result count, toasts.
- **Keyboard:** tabs arrow-key roving focus; modal ESC + focus on open; native `<details>` accordions; selects are native.
- **Reduced motion:** global `prefers-reduced-motion` override kills animations and smooth scroll.
- **Theming:** class-based `.dark` with a pre-paint inline script; `color-scheme` set per theme; theme colour meta for mobile chrome.
- **Icons:** all decorative (`aria-hidden`), icon-only buttons carry `aria-label`.
