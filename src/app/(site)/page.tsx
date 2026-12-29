import Link from "next/link";
import { CALCULATORS, CATEGORY_META, summarize, type CalculatorCategory } from "@/lib/calculators/registry";
import { SEED_SCENARIOS } from "@/lib/scenarios";
import { BLOG_POSTS, FEATURES } from "@/content/site";
import { Icon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/typography";
import { Sparkline } from "@/components/ui/charts";

function BoardPreview() {
  const rows = SEED_SCENARIOS.map((s, i) => {
    const def = CALCULATORS.find((c) => c.slug === s.calculator)!;
    const { primary } = summarize(s.calculator, s.inputs);
    return { scenario: s, def, primary, index: i };
  });

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          <span className="eyebrow text-ink-2">Scenario board</span>
        </div>
        <span className="tnum text-2xs text-faint">Alvarez Studio · Dec 2026</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map(({ scenario, def, primary }) => (
          <li key={scenario.id} className="grid grid-cols-[36px_1fr_auto] items-center gap-4 px-5 py-3.5 sm:px-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-accent">
              <Icon name={def.icon} size={17} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{scenario.name}</p>
              <p className="truncate text-xs text-muted">
                {def.shortName}
                {primary?.hint ? ` · ${primary.hint}` : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="tnum text-base font-semibold text-ink">{primary?.value ?? "—"}</p>
              <p className="text-2xs text-faint">{primary?.label}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3">
        <span className="flex items-center gap-2 text-xs text-muted">
          <Sparkline points={[3, 5, 4, 6, 7, 9, 8, 11].map((y, x) => ({ x, y }))} width={64} height={22} />
          Saved in your browser
        </span>
        <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
          Open dashboard <Icon name="arrowRight" size={13} />
        </Link>
      </div>
    </div>
  );
}

const STEPS = [
  {
    n: "01",
    title: "Calculate",
    body: "Pick one of ten calculators, adjust the inputs and watch every metric, chart and schedule update as you type.",
  },
  {
    n: "02",
    title: "Pin to the board",
    body: "Save the result as a named scenario. It stays in your browser — no account, no server, nothing to set up.",
  },
  {
    n: "03",
    title: "Compare",
    body: "Select up to three scenarios to compare headline numbers side by side, with a chart of the difference.",
  },
];

export default function HomePage() {
  const categories = Array.from(new Set(CALCULATORS.map((c) => c.category))) as CalculatorCategory[];

  return (
    <>
      {/* ------------------------------------------------------------ Hero */}
      <section className="border-b border-line">
        <div className="container-page grid gap-14 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-24">
          <div className="animate-fade-up">
            <p className="eyebrow mb-5 flex items-center gap-2.5">
              <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
              Finance calculator &amp; planning suite
            </p>
            <h1 className="display-xl text-ink">
              Every paycheck, loan and&nbsp;runway on one board.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-2">
              Finboard turns ten finance calculators into one calm planning board. Run the numbers, pin the
              result, compare scenarios side by side — in your browser, in light or dark.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/calculators" className={buttonClasses({ variant: "primary", size: "lg" })}>
                Open the calculator hub
                <Icon name="arrowRight" size={16} />
              </Link>
              <Link href="/dashboard" className={buttonClasses({ variant: "secondary", size: "lg" })}>
                See the sample board
              </Link>
            </div>
            <p className="mt-6 text-xs text-faint">
              <span className="tnum">10</span> calculators · <span className="tnum">34</span> pages · Next.js 16 · React 19 · Tailwind CSS 4
            </p>
          </div>

          <div className="animate-fade-up" style={{ animationDelay: "80ms" }}>
            <BoardPreview />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Fact strip */}
      <section aria-label="Finboard at a glance" className="border-b border-line bg-surface/60">
        <div className="container-page grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
          {[
            { k: "10", v: "working calculators", s: "income · borrowing · saving · business" },
            { k: "34", v: "routes in the template", s: "marketing, journal, app and legal" },
            { k: "15", v: "reusable components", s: "from button to chart engine" },
            { k: "0", v: "chart dependencies", s: "SVG charts drawn in-house" },
          ].map((f) => (
            <div key={f.v} className="flex flex-col gap-1 px-1 py-6 md:px-6 md:first:pl-0 md:last:pr-0">
              <span className="tnum font-serif text-4xl leading-none text-ink">{f.k}</span>
              <span className="text-sm font-medium text-ink-2">{f.v}</span>
              <span className="text-2xs text-muted">{f.s}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ Calculator index */}
      <section className="container-page py-20 lg:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            index="01"
            eyebrow="Calculators"
            title={
              <>
                Ten calculators,
                <br className="hidden sm:block" /> one shared engine.
              </>
            }
            description="Each calculator is a real page: inputs on the left, live results, charts and a schedule on the right, with the formula and assumptions written out below."
          />
          <Link href="/calculators" className={buttonClasses({ variant: "outline", size: "md", className: "shrink-0" })}>
            Browse the hub
            <Icon name="arrowUpRight" size={15} />
          </Link>
        </div>

        <ol className="mt-12 grid gap-x-12 border-t border-line md:grid-cols-2">
          {CALCULATORS.map((calc, i) => (
            <li key={calc.slug} className="border-b border-line">
              <Link
                href={`/calculators/${calc.slug}`}
                className="group grid grid-cols-[44px_1fr_auto] items-start gap-4 py-5 transition-colors hover:bg-surface/70"
              >
                <span className="tnum pt-0.5 text-sm text-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-medium text-ink transition-colors group-hover:text-accent">{calc.name}</span>
                    <Badge tone="outline">{CATEGORY_META[calc.category].label}</Badge>
                  </span>
                  <span className="mt-1 block text-sm text-muted">{calc.tagline}</span>
                </span>
                <Icon
                  name="arrowUpRight"
                  size={17}
                  className="mt-1 text-faint transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------------------------------------------------- How it works */}
      <section className="border-y border-line bg-surface/60">
        <div className="container-page py-20 lg:py-24">
          <SectionHeading
            index="02"
            eyebrow="The board"
            title="A calculator gives you a number. The board gives you a plan."
            description="The original part of Finboard is what happens after the calculation: every result can become a saved, comparable scenario."
          />
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="border-t border-ink pt-5">
                <span className="tnum font-serif text-2xl text-accent">{s.n}</span>
                <h3 className="mt-3 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "md" })}>
              Try the sample board
              <Icon name="arrowRight" size={15} />
            </Link>
            <span className="text-xs text-muted">Four sample scenarios for a fictional studio are included.</span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Features */}
      <section className="container-page py-20 lg:py-24">
        <SectionHeading
          index="03"
          eyebrow="Built to be shipped"
          title="A template that behaves like a product."
          description="Every screen uses the same tokens and components, so re-skinning Finboard is one file — and shipping it is a static export."
        />
        <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-card p-6">
              <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-md bg-accent-soft text-accent">
                <Icon name={f.icon} size={18} />
              </span>
              <h3 className="text-base font-semibold text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c} href={`/calculators?category=${c}`}>
              <Badge tone="neutral" className="cursor-pointer hover:border-accent-line hover:text-accent">
                {CATEGORY_META[c].label} · {CALCULATORS.filter((x) => x.category === c).length}
              </Badge>
            </Link>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------------- Journal */}
      <section className="border-t border-line">
        <div className="container-page py-20 lg:py-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading index="04" eyebrow="Journal" title="Notes on pay, tax and planning." />
            <Link href="/blog" className={buttonClasses({ variant: "outline", size: "md", className: "shrink-0" })}>
              Read the journal
              <Icon name="arrowUpRight" size={15} />
            </Link>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {BLOG_POSTS.map((post) => (
              <article key={post.slug} className="group flex flex-col border-t border-line pt-5">
                <div className="flex items-center gap-2 text-2xs text-muted">
                  <span className="text-accent">{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tnum">{post.date}</span>
                </div>
                <h3 className="mt-3 text-lg leading-snug font-semibold text-ink transition-colors group-hover:text-accent">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent"
                  aria-label={`Read ${post.title}`}
                >
                  {post.readingTime} <Icon name="arrowRight" size={13} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- CTA */}
      <section className="container-page pb-4">
        <div className="grid items-center gap-8 rounded-xl border border-line bg-card px-6 py-10 sm:px-10 lg:grid-cols-[1fr_auto] lg:py-12">
          <div>
            <p className="eyebrow mb-3">Start here</p>
            <h2 className="display-md text-ink">Start with your next paycheck.</h2>
            <p className="mt-3 max-w-lg text-base text-muted">
              No sign-up. Pick a calculator, adjust the numbers, and save the result to your board when it looks right.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/calculators/take-home-pay" className={buttonClasses({ variant: "primary", size: "lg" })}>
              Take-home pay calculator
            </Link>
            <Link href="/pricing" className={buttonClasses({ variant: "outline", size: "lg" })}>
              See pricing
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
