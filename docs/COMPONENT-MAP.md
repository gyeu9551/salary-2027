# Finboard — Page ↔ Component Map

Which file renders every route, which components it composes, where its data comes from, and which
states it covers. Use this when re-skinning, swapping copy, or replacing a data source.

- **35 routes + 404** · **17 UI primitives** · **16 feature components** · **8 lib modules**
- Route files are thin: they set `metadata`, fetch static content, and mount one client feature component.
- All money formatting flows through `src/lib/prefs.ts`; all calculations through `src/lib/engine/calculators.ts`.

---

## 1. Layers

```
src/app/**/page.tsx            route (server component; metadata + static params)
  └─ src/app/**/layout.tsx     SiteLayout (header/footer) · AppLayout (sidebar shell) · AuthLayout
       └─ feature component    src/components/*.tsx      ("use client" where interactive)
            ├─ UI primitive    src/components/ui/*.tsx   button, input, modal, charts …
            └─ lib / content   src/lib/*, src/content/site.ts
```

| Layer | Path | Rule of thumb |
|---|---|---|
| Routes | `src/app/` | Server components. No business logic — only `metadata`, `generateStaticParams`, and composition. |
| Layouts | `(site)/layout.tsx`, `(app)/layout.tsx`, `auth-layout.tsx`, root `layout.tsx` | Fonts, theme script, ToastProvider, skip link, header/footer/sidebar. |
| Feature components | `src/components/*.tsx` | One file per screen or cross-screen widget. Client components hold state. |
| UI primitives | `src/components/ui/*.tsx` | Presentational, token-driven, no product copy. |
| Lib | `src/lib/` | Pure logic + storage. Engine has zero React/DOM imports. |
| Content | `src/content/site.ts` | Journal posts, solutions, features, FAQ, pricing tiers, changelog. |

---

## 2. Route → component matrix

### A. Marketing & content — 15 routes (`src/app/(site)/`, wrapped by `SiteHeader` + `SiteFooter`)

| # | Route | Route file | Feature components | UI primitives | Data |
|---|---|---|---|---|---|
| 1 | `/` | `(site)/page.tsx` | `BoardPreview` (client) | `Button`, `Badge`, `SectionHeading`, `Sparkline`, `Icon` | `CALCULATORS`, `SEED_SCENARIOS`, `BLOG_POSTS`, `FEATURES` |
| 2 | `/features` | `(site)/features/page.tsx` | — | `PageHeader`, `SectionHeading`, `Button`, `Icon` | `FEATURES`, `CALCULATORS` |
| 3 | `/solutions` | `(site)/solutions/page.tsx` | — | `PageHeader`, `Icon` | `SOLUTIONS`, `CALCULATOR_MAP` |
| 4 | `/solutions/personal` | `(site)/solutions/[audience]/page.tsx` | `SampleScenarioValue` (client) | `Badge`, `Button`, `Icon` | `SOLUTIONS`, `SEED_SCENARIOS` |
| 5 | `/solutions/freelancers` | ″ | ″ | ″ | ″ |
| 6 | `/solutions/businesses` | ″ | ″ | ″ | ″ |
| 7 | `/pricing` | `(site)/pricing/page.tsx` | — | `PageHeader`, `Button`, `Icon` | `PRICING_TIERS` |
| 8 | `/about` | `(site)/about/page.tsx` | — | `PageHeader`, `SectionHeading`, `Button`, `Icon` | static copy |
| 9 | `/contact` | `(site)/contact/page.tsx` (client) | — | `PageHeader`, `Button`, `Field`, `Input`, `Select`, `Icon` | local validation + success panel |
| 10 | `/faq` | `(site)/faq/page.tsx` | — | `PageHeader`, `Icon` | `FAQS` |
| 11 | `/blog` | `(site)/blog/page.tsx` | `BlogIndex` (client) | `PageHeader`, `Input`, `Tabs`, `EmptyState`, `Icon` | `BLOG_POSTS`, `lib/blog-filter.ts` |
| 12 | `/blog/take-home-pay-mistakes` | `(site)/blog/[slug]/page.tsx` | — | `Button`, `Icon` | `BLOG_POSTS` (`generateStaticParams`) |
| 13 | `/blog/emergency-fund-runway` | ″ | — | ″ | ″ |
| 14 | `/blog/freelance-tax-quarters` | ″ | — | ″ | ″ |
| 15 | `/blog/extra-loan-payments` | ″ | — | ″ | ″ |
| — | `/legal/terms` | `(site)/legal/terms/page.tsx` | `LegalPage` | `PageHeader` | inline `sections[]` |
| — | `/legal/privacy` | `(site)/legal/privacy/page.tsx` | `LegalPage` | `PageHeader` | inline `sections[]` |

### B. Calculators — 11 routes (`src/app/(site)/calculators/`)

| # | Route | Route file | Feature components | UI primitives | Data / state |
|---|---|---|---|---|---|
| 16 | `/calculators` | `(site)/calculators/page.tsx` | `CalculatorHub` (client) | `PageHeader`, `Input`, `Tabs`, `EmptyState`, `Badge`, `Icon` | `CALCULATORS`, `CATEGORY_META`, `summarize()`; search + category tabs + `?category=` |
| 17 | `/calculators/take-home-pay` | `(site)/calculators/[slug]/page.tsx` | `CalculatorWorkbench` → `FieldControl`, `ResultPanel` | `Input`, `Select`, `Field`, `Button`, `Modal`, `DataTable`, `DonutChart`, `BarChart`, `Toast`, `Badge` | `CALCULATORS` registry; inputs state → `def.compute()` memoised on inputs + prefs |
| 18 | `/calculators/freelance-tax` | ″ | ″ (`FieldControl`, `ResultPanel`) | ″ | ″ |
| 19 | `/calculators/loan-mortgage` | ″ | ″ (`ResultPanel` with amortization `DataTable` + CSV/print) | ″ | ″ |
| 20 | `/calculators/savings-runway` | ″ | ″ (`LineChart`, conditional fields via `when`) | ″ | ″ |
| 21 | `/calculators/income-tax-brackets` | ″ | ″ (`BarChart` tax by bracket) | ″ | ″ (2025 US federal tables) |
| 22 | `/calculators/vat-sales-tax` | ″ | ″ | ″ | ″ |
| 23 | `/calculators/retirement-projection` | ″ | ″ (`LineChart`, `DonutChart`) | ″ | ″ |
| 24 | `/calculators/invoice-quote` | ″ | ″ (`LineItemsEditor`) | ″ | ″ (line items array input) |
| 25 | `/calculators/currency-converter` | ″ | ″ (`moneyMode: "literal"` amount field) | ″ | `CURRENCIES` sample rates |
| 26 | `/calculators/compound-interest` | ″ | ″ (`LineChart`, `BarChart`-free) | ″ | ″ |

### C. App — 7 routes (`src/app/(app)/`, wrapped by `AppShell` → `AppSidebar`)

| # | Route | Route file | Feature components | UI primitives | Data / state |
|---|---|---|---|---|---|
| 27 | `/dashboard` | `(app)/dashboard/page.tsx` | `DashboardClient` (client) | `PageHeader`, `Tabs`, `Button`, `Modal`, `EmptyState`, `SkeletonCard`, `BarChart`, `Sparkline`, `Badge`, `Toast` | `readScenarios()` localStorage; compare up to 3 + **delta row**; delete/undo; reset/undo |
| 28 | `/dashboard/new` | `(app)/dashboard/new/page.tsx` | `NewScenarioClient` → `FieldControl`, `LineItemsEditor` | `Select`, `Field`, `Input`, `Button`, `Toast`, `Icon` | `CALCULATORS`, `SEED_SCENARIOS`; live preview + validation |
| 29 | `/dashboard/scenario` | `(app)/dashboard/scenario/page.tsx` | `ScenarioDetailClient` (client, `?id=`) → `FieldControl`, `LineItemsEditor`, `ResultPanel` | `Badge`, `Button`, `Modal`, `Skeleton`, `EmptyState`, `Toast`, `Field`, `Input` | one scenario from localStorage; **edit-in-place autosave**; duplicate; delete + undo; CSV/print |
| 30 | `/settings` | `(app)/settings/page.tsx` | `SettingsClient` (client) | `Field`, `Input`, `Select`, `Button`, `Modal`, `Toast`, `Icon` | `usePrefs()` (currency/locale), `readScenarios()`, theme (`theme-toggle.tsx`) |
| 31 | `/signin` | `signin/page.tsx` (client, `AuthLayout`) | — | `Field`, `Input`, `Button`, `Icon` | `useSession()` (`lib/auth.ts`); validation, loading, success, demo account |
| 32 | `/signup` | `signup/page.tsx` (client, `AuthLayout`) | — | `Field`, `Input`, `Button`, `Icon` | `useSession()`; name/email/password/terms validation |
| 33 | `/forgot-password` | `forgot-password/page.tsx` (client, `AuthLayout`) | — | `Field`, `Input`, `Button`, `Icon` | email validation, loading, sent panel |

### D. System

| Item | File | Notes |
|---|---|---|
| 404 (route 34/35 wrapper) | `src/app/not-found.tsx` | "This page isn't on the board." + links to hub / home. |
| Site error boundary | `src/app/(site)/error.tsx` | Client boundary for marketing/calculator routes; `reset()` + reference digest. |
| App error boundary | `src/app/(app)/error.tsx` | Client boundary inside `AppShell`; reassures that scenarios stay in localStorage. |
| Root error boundary | `src/app/global-error.tsx` | Catches root-layout failures (inline styles, no CSS dependency). |
| Loading UI | `src/app/(site)/loading.tsx`, `src/app/(app)/loading.tsx` | Skeleton pages (`Skeleton`, `SkeletonText`, `SkeletonCard`). |

> Note: the 35 route count = 15 marketing/content + 11 calculators + 7 app + 2 legal. 404 and the
> error/loading files are system files, not routes.

---

## 3. Component inventory

### 3-1. UI primitives (`src/components/ui/`)

| Component | File | Key props | Used by |
|---|---|---|---|
| `Button` / `buttonClasses` | `button.tsx` | `variant: primary \| secondary \| outline \| ghost \| danger \| link`, `size: sm \| md \| lg \| icon` | every screen |
| `Input` / `Field` | `input.tsx` | `prefix`, `suffix`, `invalid`; `Field`: `label`, `hint`, `error`, `optional` | calculators, auth, settings, dashboard, new scenario, blog search |
| `Select` | `select.tsx` | `options[{value,label}]`, `invalid` | calculator fields, settings, new scenario |
| `Tabs` | `tabs.tsx` | `items[{value,label,count}]`, `value`, `onChange`, roving tabindex + arrow keys | calculator hub, dashboard, journal |
| `Badge` | `badge.tsx` | `tone: neutral \| accent \| positive \| warn \| danger \| outline` | headers, cards, comparisons |
| `DataTable` | `table.tsx` | `columns`, `rows`, `right[]`, `caption`, `dense`, `maxHeight`, `className` | calculator results, **CSV export source**, print view |
| `Modal` | `modal.tsx` | `open`, `onClose`, `title`, `description`, `footer`, `width`; focus trap + restore + Escape | save scenario, delete, reset board |
| `ToastProvider` / `useToast` | `toast.tsx` | `toast({title, description, tone, action?: {label, onClick}, duration})`; `aria-live` region | save, export, delete/undo, reset/undo, settings |
| `EmptyState` | `empty-state.tsx` | `icon`, `title`, `description`, `action` | dashboard, hub, journal, scenario missing |
| `Skeleton` / `SkeletonText` / `SkeletonCard` | `skeleton.tsx` | — | loading.tsx, dashboard, scenario detail, error |
| `DonutChart` / `LineChart` / `BarChart` / `Sparkline` | `charts.tsx` | data + `formatValue` / `yFormat`; SVG, theme tokens `--chart-1…5`, no dependencies | result panel, dashboard compare/cards, home |
| `ThemeToggle` | `theme-toggle.tsx` | exports `THEME_KEY`, `themeScript` (pre-paint) | header, sidebar, auth |
| `Logo` / `LogoMark` | `logo.tsx` | `size`, `href` | header, footer, sidebar, auth, error |
| `Icon` | `icons.tsx` | `name` (43 icons), `size`, `strokeWidth`; `aria-hidden` | everywhere |
| `PageHeader` / `SectionHeading` / `Stat` / `Note` | `typography.tsx` | heading levels (h1 / h2), eyebrow, actions | marketing, app pages |
| `Card` / `CardTitle` | `card.tsx` | — | available for extension |

### 3-2. Feature components (`src/components/`)

| Component | File | Responsibility |
|---|---|---|
| `SiteHeader` | `site-header.tsx` | Primary nav, theme toggle, account menu (signed in) or Sign in link, "Open dashboard", mobile menu; shows demo session state. |
| `SiteFooter` | `site-footer.tsx` | 4-column footer, legal note, stack line; hidden in print. |
| `AppShell` / `AppSidebar` | `app-sidebar.tsx` | Dashboard grid shell + sidebar nav; workspace card swaps between guest card and `AccountMenu`; hidden in print. |
| `AccountMenu` | `account-menu.tsx` | Signed-in avatar button + dropdown (`role=menu`): profile, Dashboard, Settings, Sign out; Escape/outside click, focus return. Variants: `header` / `sidebar`. |
| `AuthLayout` | `auth-layout.tsx` | Split auth screen with value points and theme toggle. |
| `BoardPreview` | `board-preview.tsx` | Home hero sample board (client; follows display currency/locale). |
| `SampleScenarioValue` | `sample-scenario-value.tsx` | Solution page sample headline that follows display currency/locale. |
| `CalculatorHub` | `calculator-hub.tsx` | Search + category tabs + result count + cards + empty state (client). |
| `CalculatorWorkbench` | `calculator-workbench.tsx` | Calculator page: input panel, save modal, results; exports `FieldControl`, `LineItemsEditor`, `ResultPanel`. |
| `FieldControl` / `MoneyField` | `calculator-workbench.tsx` | Select / percent / number / money inputs. Money inputs show the active display currency and store USD base; literal money fields (currency converter) use their own symbol. |
| `LineItemsEditor` | `calculator-workbench.tsx` | Invoice line items (description, qty, unit price in display currency, remove/add). |
| `ResultPanel` | `calculator-workbench.tsx` | Headline metric, secondary metrics, charts, table with **Export CSV** + **Print**, print-only document header. |
| `DashboardClient` | `dashboard-client.tsx` | Scenario board: summary strip, category tabs, compare selection (max 3) with bar chart + **delta row**, cards, delete/undo, reset/undo, duplicate. |
| `NewScenarioClient` | `new-scenario-client.tsx` | Scenario builder: calculator select, sample starters, inputs, live preview, validation, save. |
| `ScenarioDetailClient` | `scenario-detail-client.tsx` | One scenario: editable name/note/inputs with autosave, live results, duplicate, delete + undo, CSV/print. |
| `SettingsClient` | `settings-client.tsx` | Theme cards, **currency & locale** selects + preview, workspace profile (read-only), storage reset with undo, rate notes. |
| `BlogIndex` | `blog-index.tsx` | Journal search, category tabs, tag chips, count, deep links (`?q=`, `?category=`, `?tag=`), empty state. |
| `LegalPage` | `legal-page.tsx` | Numbered sections + sticky "On this page" nav. |

---

## 4. Lib modules & hooks (`src/lib/`)

| Module | Exports | Used by |
|---|---|---|
| `engine/calculators.ts` | 10 pure calculators + `formatMoney`/`formatNumber`/`formatPercent`/`compactMoney` (engine-level formatters used by tests) | registry, tests |
| `calculators/registry.ts` | `CALCULATORS`, `CALCULATOR_MAP`, `getCalculator`, `visibleFields`, `computeView`, `summarize`, `CATEGORY_META`, `CURRENCIES` (re-export) | every calculator screen, dashboard, home, hub, solutions |
| `prefs.ts` | `CURRENCIES`, `CURRENCY_MAP`, `LOCALES`, `DEFAULT_PREFS`, `getPrefs/setPrefs/loadPrefs/resetPrefs`, `convertFromUsd/convertToUsd`, `formatDisplayMoney`, `formatAmount`, `compactDisplayMoney`, `formatDisplayNumber/Percent/Date`, `prefsPreview` | registry money helpers, charts, components, scenarios date |
| `use-prefs.ts` | `usePrefs()` hook (subscribes to `finboard:prefs-changed` + storage) | workbench, dashboard, detail, new scenario, settings, hub, blog previews |
| `auth.ts` | `SESSION_KEY`, `DEMO_PROFILE`, `normalizeSession`, `initials`, `readSession`, `signIn`, `signOut` | account menu, auth pages |
| `use-session.ts` | `useSession()` hook | header, sidebar, signin, signup, account menu |
| `scenarios.ts` | `Scenario`, `SEED_SCENARIOS`, `SAMPLE_WORKSPACE`, `readScenarios`, `upsertScenario`, `deleteScenario`, `restoreScenario`, `replaceScenarios`, `loadSampleBoard`, `clearScenarios`, `insertScenarioAt`, `relativeDate` | dashboard, detail, new, workbench, settings, home |
| `csv.ts` | `escapeCsvCell`, `toCsv`, `csvFilename`, `csvDownloadBody`, `downloadCsv` | `ResultPanel` export button |
| `delta.ts` | `computeDelta`, `signedNumber`, `formatDeltaPercent`, `DIRECTION_ARROW` | dashboard compare delta row |
| `blog-filter.ts` | `filterPosts`, `postCategories`, `postTags` | `BlogIndex` |
| `utils.ts` | `cn`, `BASE_PATH`, `asset` | everywhere |

Storage keys: `finboard.scenarios.v1` · `finboard.prefs.v1` · `finboard.session.v1` · `finboard.theme`.

---

## 5. Where to change what

| Want to change… | Edit |
|---|---|
| Colours, type scale, radii, shadows, print palette | `src/app/globals.css` |
| Calculator list, fields, defaults, copy, formulas, FAQ | `src/lib/calculators/registry.ts` |
| Calculator maths | `src/lib/engine/calculators.ts` + `tests/engine.test.ts` |
| Currencies, sample rates, locales | `src/lib/prefs.ts` |
| Seed scenarios & workspace story | `src/lib/scenarios.ts` |
| Journal posts, tags, solutions, features, FAQ, pricing | `src/content/site.ts` |
| Header / footer / sidebar navigation | `site-header.tsx` `NAV` · `site-footer.tsx` `COLUMNS` · `app-sidebar.tsx` `PRIMARY` / `SECONDARY` |
| Brand mark / wordmark | `src/components/ui/logo.tsx`, `src/app/icon.svg` |
| Metadata / fonts | `src/app/layout.tsx` |
| Print layout | `@media print` block in `globals.css` + `print:` / `.no-print` / `.print-only` markers |
| Auth | `src/lib/auth.ts` → replace with your provider (NextAuth, Clerk, Supabase …) |
| Persistence | `src/lib/scenarios.ts` (only module that touches scenario storage) |

---

## 6. State coverage matrix

| Screen | Empty | Loading | Error / validation | Success | Disabled |
|---|---|---|---|---|---|
| Calculator workbench | — | live recompute | invalid numbers clamp to 0 | toast on save / reset / export | save disabled while name < 2 chars? (validation message) |
| Save modal | — | — | inline name error (`role=alert`) | toast + close | — |
| Dashboard | EmptyState + load samples | SkeletonCard ×3 | 4th compare refused toast | toasts for delete/undo/reset/duplicate | Compare disabled < 2 selected |
| Scenario detail | "Scenario not found" EmptyState | skeleton | "could not be calculated" fallback | "Auto-saved" indicator | Reset when no calculator |
| New scenario | live preview placeholder | — | name validation | toast + redirect | — |
| Settings | 0 scenarios (reset disabled) | — | — | toasts for currency/locale/reset + undo | Reset disabled at 0 |
| Sign in / Sign up | — | button "Signing in…"/"Creating account…" | field errors + `role=alert` | success panel | button disabled while loading |
| Contact | — | "Sending…" | per-field errors | success panel | — |
| Journal | EmptyState + clear filters | — | — | count updates (`aria-live`) | — |
| Site / App | — | `loading.tsx` skeletons | `error.tsx` boundaries + `global-error.tsx` | — | — |
| 404 | — | — | — | — | — |
