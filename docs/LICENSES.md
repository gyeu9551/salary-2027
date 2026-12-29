# Finboard — License map

Finboard ships with only assets that may be redistributed inside a commercial template.

| Asset | Source | License | Files |
|---|---|---|---|
| **Inter** (variable) | https://rsms.me/inter/ · Google Fonts repo `ofl/inter` | SIL Open Font License 1.1 | `src/fonts/Inter-Variable.ttf`, `src/fonts/OFL-Inter.txt` |
| **Instrument Serif** (Regular + Italic) | https://github.com/Instrument/instrument-serif · Google Fonts repo `ofl/instrumentserif` | SIL Open Font License 1.1 | `src/fonts/InstrumentSerif-Regular.ttf`, `src/fonts/InstrumentSerif-Italic.ttf`, `src/fonts/OFL-InstrumentSerif.txt` |
| **Finboard icon set** (43 stroke icons) | Drawn for this template | MIT (part of the template) | `src/components/ui/icons.tsx` |
| **Finboard logo mark** | Drawn for this template | MIT (part of the template) | `src/components/ui/logo.tsx` |
| **SVG chart components** | Written for this template | MIT (part of the template) | `src/components/ui/charts.tsx` |
| **Next.js** | Vercel | MIT | dependency |
| **React / React DOM** | Meta | MIT | dependency |
| **Tailwind CSS 4** | Tailwind Labs | MIT | dev dependency |
| **TypeScript** | Microsoft | Apache-2.0 | dev dependency |
| **Vitest** | Vitest team | MIT | dev dependency |
| Sample copy, calculator formulas, sample data | Written for this template | MIT (part of the template) | `src/content/`, `src/lib/` |

**Notes**
- No stock photography, no third-party icon packs, no chart library, no paid fonts. Every image in the template
  is either an SVG drawn in code or a screenshot of the template itself.
- Documentation assets in `docs/`: `Finboard-Quickstart.pdf` (generated from HTML with the template's own fonts),
  `screenshots/*.png` (captures of the running template), `design-tokens.json`, `AGENTS.md`, `COMPONENT-MAP.md`,
  `PRESENTATION-PLAN.md` — all part of the template (MIT).
- Tax tables: 2025 US federal income tax brackets (IRS Rev. Proc. 2024-40) and standard deduction amounts are
  public-domain government data.
- Currency rates (in `src/lib/prefs.ts` and the currency converter) are fictional sample data, not market data.
- All people, businesses and figures (Nora Alvarez, Alvarez Studio, scenarios) are fictional.
