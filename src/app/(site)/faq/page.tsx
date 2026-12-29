import type { Metadata } from "next";
import Link from "next/link";
import { FAQS } from "@/content/site";
import { PageHeader } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about Finboard: what it includes, how data is stored, which tax tables and rates ship with it.",
};

export default function FaqPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="FAQ"
        title="Questions, answered plainly."
        description="What is inside the template, where your data lives, and what the calculators assume."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_280px]">
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                {item.q}
                <Icon name="chevronDown" size={17} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <aside className="space-y-4 self-start">
          <div className="rounded-lg border border-line bg-card p-5">
            <p className="eyebrow mb-2">Still curious?</p>
            <p className="text-sm text-muted">Try a calculator or ask us directly.</p>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/calculators" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
                Calculator hub <Icon name="arrowRight" size={14} />
              </Link>
              <Link href="/contact" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
                Contact us <Icon name="arrowRight" size={14} />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
