import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, SectionHeading } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Why Finboard exists: a finance calculator suite rebuilt as a complete, tokenised Next.js template.",
};

const PRINCIPLES = [
  { icon: "calculator", title: "Real maths, not mock-ups", body: "Every number on every screen comes from a typed engine function with unit tests — the charts redraw from the same result." },
  { icon: "layers", title: "One place for the answer", body: "A calculator gives a number. Saving it to the board turns it into something you can compare, revisit and plan with." },
  { icon: "sun", title: "Quiet by design", body: "No gradients, no blobs, no stock dashboard gloss. Paper, ink, hairlines and one ledger-green accent that gets out of the way." },
];

export default function AboutPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="About"
        title="Built to be a product, not a landing page."
        description="Finboard is a finance calculator and planning suite — ten working calculators, a scenario board and an editorial marketing site, packaged as a Next.js template."
      />

      <section className="mt-12 grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="max-w-2xl space-y-5 text-base leading-relaxed text-ink-2">
          <p>
            Most finance templates stop at a pretty hero and a few screenshot cards. Finboard started from the opposite end: a
            calculation engine that had to be correct first. Take-home pay, amortization, bracket-by-bracket income tax,
            retirement projections, invoices, VAT, currency and compound interest — each one a pure function, each one tested.
          </p>
          <p>
            Around that engine we built the product a finance suite actually needs: a calculator hub, a dedicated page for
            every calculator with its formula and assumptions written out, and a scenario board that keeps your results in
            one place so two plans can sit side by side.
          </p>
          <p>
            The whole interface runs on one set of design tokens. Change the accent colour in a single file and the buttons,
            charts, focus rings and dark mode all follow. That is the point of a template: your brand, not ours.
          </p>
        </div>
        <aside className="space-y-4">
          <div className="rounded-lg border border-line bg-card p-5">
            <p className="eyebrow mb-4">By the numbers</p>
            <dl className="space-y-3">
              {[
                ["Calculators", "10"],
                ["Routes in the template", "34 + 404"],
                ["Reusable components", "15"],
                ["Engine unit tests", "53"],
                ["Runtime chart dependencies", "0"],
                ["Themes", "Light · Dark"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line/70 pb-2.5 last:border-0 last:pb-0">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="tnum text-sm font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-lg border border-line bg-surface p-5 text-sm text-muted">
            <p className="font-medium text-ink">Sample data notice</p>
            <p className="mt-1">
              The workspace, people and scenarios on this site are fictional. Finboard is not financial advice and should not be
              used for real tax or investment decisions without checking your own figures.
            </p>
          </div>
        </aside>
      </section>

      <section className="mt-20">
        <SectionHeading eyebrow="Principles" title="Three rules we designed by." />
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="border-t border-ink pt-5">
              <Icon name={p.icon} size={20} className="text-accent" />
              <h3 className="mt-3 text-base font-semibold text-ink">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 flex flex-col items-start justify-between gap-6 rounded-xl border border-line bg-card p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="display-md text-ink">See it working.</h2>
          <p className="mt-1.5 text-sm text-muted">Open the calculator hub or explore the sample board.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/calculators" className={buttonClasses({ variant: "primary", size: "md" })}>
            Calculator hub
          </Link>
          <Link href="/dashboard" className={buttonClasses({ variant: "secondary", size: "md" })}>
            Sample board
          </Link>
        </div>
      </section>
    </div>
  );
}
