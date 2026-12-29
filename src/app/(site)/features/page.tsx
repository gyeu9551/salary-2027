import type { Metadata } from "next";
import Link from "next/link";
import { FEATURES } from "@/content/site";
import { CALCULATORS } from "@/lib/calculators/registry";
import { PageHeader, SectionHeading } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Features",
  description: "What is inside Finboard: ten calculators, a scenario board, SVG charts, light and dark themes, and a tokenised component library.",
};

const COMPONENTS = [
  "Button", "Input & Field", "Select", "Card", "Tabs", "Badge", "DataTable", "Modal",
  "Toast", "Skeleton", "EmptyState", "Donut / Line / Bar / Sparkline", "App sidebar", "Site header", "Site footer",
];

export default function FeaturesPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="Features"
        title="Everything a finance product needs, already wired."
        description="Finboard is not a set of static screens. Every calculator works, every chart is drawn from live numbers, and every state — empty, loading, error, success — is designed."
        actions={
          <Link href="/calculators" className={buttonClasses({ variant: "primary", size: "md" })}>
            Try a calculator <Icon name="arrowRight" size={15} />
          </Link>
        }
      />

      <section className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="bg-card p-6">
            <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-md bg-accent-soft text-accent">
              <Icon name={f.icon} size={18} />
            </span>
            <h2 className="text-base font-semibold text-ink">{f.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <SectionHeading eyebrow="What is inside" title="Ten calculators, each with its own page." />
          <ul className="mt-6 grid gap-x-8 border-t border-line sm:grid-cols-2">
            {CALCULATORS.map((c) => (
              <li key={c.slug} className="border-b border-line">
                <Link href={`/calculators/${c.slug}`} className="group flex items-center justify-between gap-3 py-3.5">
                  <span className="flex items-center gap-3">
                    <Icon name={c.icon} size={17} className="text-accent" />
                    <span className="text-sm font-medium text-ink group-hover:text-accent">{c.name}</span>
                  </span>
                  <Icon name="arrowUpRight" size={15} className="text-faint group-hover:text-accent" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <aside>
          <SectionHeading eyebrow="Design system" title="15 components, one token file." />
          <ul className="mt-6 flex flex-wrap gap-2">
            {COMPONENTS.map((c) => (
              <li key={c} className="rounded-pill border border-line bg-card px-3 py-1 text-xs text-ink-2">
                {c}
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-lg border border-line bg-surface p-5 text-sm text-muted">
            All colours, type sizes, radii and shadows are CSS custom properties in{" "}
            <code className="rounded bg-card px-1 py-0.5 font-mono text-2xs">src/app/globals.css</code>. Dark mode is a second value set for the same
            names — no duplicated utility classes.
          </div>
        </aside>
      </section>
    </div>
  );
}
