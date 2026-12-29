import Link from "next/link";
import { LogoMark } from "@/components/ui/logo";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Product",
    links: [
      { href: "/calculators", label: "All 10 calculators" },
      { href: "/dashboard", label: "Scenario dashboard" },
      { href: "/features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { href: "/solutions/personal", label: "Personal finance" },
      { href: "/solutions/freelancers", label: "Freelancers" },
      { href: "/solutions/businesses", label: "Small businesses" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/blog", label: "Journal" },
      { href: "/faq", label: "FAQ" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/privacy", label: "Privacy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer no-print mt-24 border-t border-line bg-surface/60">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_2.6fr]">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5">
            <LogoMark size={24} />
            <span className="text-base font-semibold tracking-tight text-ink">
              finboard<span className="text-accent">.</span>
            </span>
          </div>
          <p className="mt-3 text-sm text-muted">
            Ten finance calculators and one scenario board, built as a complete Next.js template.
          </p>
          <p className="mt-4 text-2xs leading-relaxed text-faint">
            Finboard is a template with sample data. Nothing here is financial advice; calculations run in your browser.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="eyebrow mb-3">{col.title}</h2>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-ink-2 transition-colors hover:text-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Finboard. A finance calculator &amp; planning suite template.</span>
          <span className="tnum">Next.js · React 19 · TypeScript · Tailwind CSS 4</span>
        </div>
      </div>
    </footer>
  );
}
