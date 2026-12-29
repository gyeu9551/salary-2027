import type { Metadata } from "next";
import Link from "next/link";
import { SOLUTIONS } from "@/content/site";
import { CALCULATOR_MAP } from "@/lib/calculators/registry";
import { PageHeader } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Solutions",
  description: "How Finboard is used by individuals, freelancers and small businesses.",
};

export default function SolutionsPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="Solutions"
        title="One suite, three ways to use it."
        description="The same ten calculators and one board, framed for personal planning, freelance work and small studios."
      />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {SOLUTIONS.map((s) => (
          <Link
            key={s.slug}
            href={`/solutions/${s.slug}`}
            className="group flex flex-col rounded-xl border border-line bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-accent-line hover:shadow-md"
          >
            <span className="eyebrow">{s.name}</span>
            <h2 className="mt-3 text-xl leading-snug font-semibold text-ink group-hover:text-accent">{s.headline}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{s.summary}</p>
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {s.calculators.slice(0, 4).map((slug) => (
                <li key={slug} className="rounded-pill border border-line px-2.5 py-0.5 text-2xs text-ink-2">
                  {CALCULATOR_MAP[slug]?.shortName}
                </li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
              Explore {s.name.toLowerCase()} <Icon name="arrowRight" size={14} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
