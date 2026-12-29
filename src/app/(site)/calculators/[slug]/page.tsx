import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CALCULATORS, CALCULATOR_MAP, CATEGORY_META } from "@/lib/calculators/registry";
import { CalculatorWorkbench } from "@/components/calculator-workbench";
import { Icon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";

export function generateStaticParams() {
  return CALCULATORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const def = CALCULATOR_MAP[slug];
  if (!def) return { title: "Calculator not found" };
  return { title: def.name, description: def.description };
}

export default async function CalculatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const def = CALCULATOR_MAP[slug];
  if (!def) notFound();

  const related = def.related.map((s) => CALCULATOR_MAP[s]).filter(Boolean);

  return (
    <div className="container-page py-10 lg:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/calculators" className="hover:text-accent">
          Calculators
        </Link>
        <Icon name="chevronRight" size={13} className="text-faint" />
        <span className="text-ink-2">{def.shortName}</span>
      </nav>

      {/* Header */}
      <header className="mt-5 grid gap-6 border-b border-line pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft text-accent">
              <Icon name={def.icon} size={17} />
            </span>
            <Badge tone="accent">{CATEGORY_META[def.category].label}</Badge>
            <Badge tone="outline">Runs in your browser</Badge>
          </div>
          <h1 className="display-lg text-ink">{def.name}</h1>
          <p className="mt-3 text-lg text-ink-2">{def.tagline}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{def.description}</p>
        </div>
      </header>

      {/* Workbench */}
      <section aria-label="Calculator" className="mt-8">
        <CalculatorWorkbench slug={def.slug} />
      </section>

      {/* Editorial: formula, assumptions, FAQ */}
      <section className="mt-16 grid grid-cols-1 gap-12 border-t border-line pt-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="eyebrow mb-3">How it works</p>
          <p className="rounded-lg border border-line bg-surface px-4 py-3.5 font-mono text-sm leading-relaxed break-words text-ink">{def.formula}</p>
          <h2 className="mt-8 text-base font-semibold text-ink">Assumptions</h2>
          <ul className="mt-3 space-y-2.5">
            {def.assumptions.map((a) => (
              <li key={a} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                <Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent" />
                <span>{a}</span>
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-base font-semibold text-ink">Frequently asked</h2>
          <div className="mt-3 divide-y divide-line border-y border-line">
            {def.faq.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <Icon name="chevronDown" size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <aside className="space-y-8">
          <div>
            <p className="eyebrow mb-3">Related calculators</p>
            <ul className="divide-y divide-line rounded-lg border border-line bg-card">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/calculators/${r.slug}`} className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-accent">
                      <Icon name={r.icon} size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink group-hover:text-accent">{r.name}</span>
                      <span className="block truncate text-xs text-muted">{r.tagline}</span>
                    </span>
                    <Icon name="arrowRight" size={15} className="text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-line bg-surface p-5">
            <p className="eyebrow mb-2">Keep this result</p>
            <p className="text-sm leading-relaxed text-ink-2">
              Use <span className="font-medium text-ink">Save to board</span> above to name this scenario. You can reopen it,
              duplicate it with different numbers, or compare it with another scenario on the dashboard.
            </p>
            <Link href="/dashboard" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
              Go to your board <Icon name="arrowRight" size={14} />
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
