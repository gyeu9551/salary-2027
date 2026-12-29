import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SOLUTIONS, getSolution } from "@/content/site";
import { CALCULATOR_MAP, summarize } from "@/lib/calculators/registry";
import { SEED_SCENARIOS } from "@/lib/scenarios";
import { Icon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ audience: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ audience: string }> }): Promise<Metadata> {
  const { audience } = await params;
  const s = getSolution(audience);
  return s ? { title: `${s.name} — solutions`, description: s.summary } : { title: "Not found" };
}

export default async function SolutionPage({ params }: { params: Promise<{ audience: string }> }) {
  const { audience } = await params;
  const s = getSolution(audience);
  if (!s) notFound();

  const sample = SEED_SCENARIOS.find((x) => x.id === s.scenarioSlug) ?? SEED_SCENARIOS[0];
  const samplePrimary = summarize(sample.calculator, sample.inputs).primary;
  const others = SOLUTIONS.filter((x) => x.slug !== s.slug);

  return (
    <div className="container-page py-12 lg:py-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/solutions" className="hover:text-accent">
          Solutions
        </Link>
        <Icon name="chevronRight" size={13} className="text-faint" />
        <span className="text-ink-2">{s.name}</span>
      </nav>

      <header className="mt-5 max-w-3xl border-b border-line pb-8">
        <p className="eyebrow mb-3">For {s.name.toLowerCase()}</p>
        <h1 className="display-lg text-ink">{s.headline}</h1>
        <p className="mt-4 text-lg text-ink-2">{s.summary}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/calculators" className={buttonClasses({ variant: "primary", size: "md" })}>
            Open the calculator hub <Icon name="arrowRight" size={15} />
          </Link>
          <Link href="/dashboard" className={buttonClasses({ variant: "secondary", size: "md" })}>
            See the sample board
          </Link>
        </div>
      </header>

      <section className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-8">
          {s.outcomes.map((o, i) => (
            <div key={o.title} className="border-t border-line pt-5">
              <span className="tnum font-serif text-xl text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="mt-1 text-lg font-semibold text-ink">{o.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{o.body}</p>
            </div>
          ))}
        </div>

        <aside className="space-y-6">
          <div className="rounded-lg border border-line bg-card p-5">
            <p className="eyebrow mb-3">Recommended calculators</p>
            <ul className="divide-y divide-line">
              {s.calculators.map((slug) => {
                const c = CALCULATOR_MAP[slug];
                if (!c) return null;
                return (
                  <li key={slug}>
                    <Link href={`/calculators/${slug}`} className="group flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span className="flex items-center gap-2.5 text-ink-2 group-hover:text-accent">
                        <Icon name={c.icon} size={16} className="text-accent" />
                        {c.name}
                      </span>
                      <Icon name="arrowRight" size={14} className="text-faint group-hover:text-accent" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-lg border border-accent-line bg-accent-soft/50 p-5">
            <Badge tone="accent" className="mb-3">
              Sample scenario
            </Badge>
            <p className="text-sm font-medium text-ink">{sample.name}</p>
            <p className="tnum mt-1 text-2xl font-semibold text-ink">{samplePrimary?.value}</p>
            <p className="text-xs text-muted">{samplePrimary?.label}</p>
            <Link href={`/dashboard/scenario?id=${encodeURIComponent(sample.id)}`} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              Open in the sample board <Icon name="arrowRight" size={13} />
            </Link>
          </div>

          <div className="text-sm text-muted">
            Other solutions:
            <div className="mt-2 flex flex-wrap gap-2">
              {others.map((o) => (
                <Link key={o.slug} href={`/solutions/${o.slug}`} className="rounded-pill border border-line bg-card px-3 py-1 text-xs text-ink-2 hover:border-accent-line hover:text-accent">
                  {o.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
