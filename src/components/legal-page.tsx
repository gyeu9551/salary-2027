import * as React from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/typography";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader eyebrow={eyebrow} title={title} description={intro} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 space-y-2 border-l border-line pl-4">
            <p className="eyebrow mb-3">On this page</p>
            {sections.map((s, i) => (
              <a key={s.heading} href={`#s-${i}`} className="block text-sm text-muted hover:text-accent">
                {s.heading}
              </a>
            ))}
          </nav>
        </aside>
        <div className="max-w-2xl">
          <p className="tnum text-xs text-muted">Last updated {updated}</p>
          {sections.map((s, i) => (
            <section key={s.heading} id={`s-${i}`} className="mt-8 scroll-mt-24">
              <h2 className="text-lg font-semibold text-ink">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mt-2.5 text-sm leading-relaxed text-ink-2">
                  {p}
                </p>
              ))}
            </section>
          ))}
          <div className="mt-12 rounded-lg border border-line bg-surface p-5 text-sm text-muted">
            Questions about this page? <Link href="/contact" className="text-accent hover:underline">Contact us</Link>.
          </div>
        </div>
      </div>
    </div>
  );
}
