import type { Metadata } from "next";
import Link from "next/link";
import { PRICING_TIERS } from "@/content/site";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple Finboard pricing: free to start, Plus for a full plan, Studio for small teams. Sample pricing for the template.",
};

const BILLING_FAQ = [
  { q: "Is the Free plan really free?", a: "Yes. The Free plan covers all ten calculators and three saved scenarios, stored in your browser. No account required." },
  { q: "Can I cancel any time?", a: "Yes — plans are month to month. Downgrading keeps your saved scenarios; the board returns to the Free limits." },
  { q: "Do you offer a discount for annual billing?", a: "Annual billing is two months free. Pricing on this page is sample data for the template — connect your billing provider to go live." },
];

export default function PricingPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="Pricing"
        title="Start free. Pay when the board becomes your plan."
        description="Every plan includes all ten calculators and both themes. Pricing shown is sample data that ships with the template."
      />

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {PRICING_TIERS.map((tier) => (
          <div
            key={tier.name}
            className={cn(
              "relative flex flex-col rounded-xl border p-6",
              tier.featured ? "border-accent bg-card shadow-md" : "border-line bg-card",
            )}
          >
            {tier.featured && (
              <span className="absolute -top-3 left-6 rounded-pill bg-accent px-2.5 py-0.5 text-2xs font-medium text-accent-ink">
                Most popular
              </span>
            )}
            <p className="eyebrow">{tier.name}</p>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="tnum font-serif text-5xl leading-none text-ink">{tier.price}</span>
              <span className="text-sm text-muted">{tier.period}</span>
            </p>
            <p className="mt-2 text-sm text-muted">{tier.description}</p>
            <ul className="mt-5 flex-1 space-y-2.5 border-t border-line pt-5">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-ink-2">
                  <Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href={tier.href}
              className={buttonClasses({ variant: tier.featured ? "primary" : "secondary", size: "md", className: "mt-6 w-full" })}
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>

      <section className="mx-auto mt-16 max-w-2xl">
        <h2 className="display-md text-center text-ink">Billing questions</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {BILLING_FAQ.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                {item.q}
                <Icon name="chevronDown" size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
