import Link from "next/link";
import { LogoMark } from "@/components/ui/logo";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { CALCULATORS } from "@/lib/calculators/registry";

export default function NotFound() {
  const suggestions = CALCULATORS.slice(0, 4);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 text-ink">
            <LogoMark />
            <span className="text-[1.06rem] font-semibold tracking-[-0.02em]">
              finboard<span className="text-accent">.</span>
            </span>
          </Link>
          <Link href="/" className="text-sm text-muted hover:text-ink">
            Back to home
          </Link>
        </div>
      </header>
      <main id="main" className="container-page flex flex-1 flex-col justify-center py-20">
        <p className="eyebrow mb-4">Error 404</p>
        <h1 className="display-xl max-w-2xl text-ink">This page isn&apos;t on the board.</h1>
        <p className="mt-4 max-w-lg text-base text-muted">
          The address may be mistyped, or the page moved. Try the calculator hub or jump to one of the favourites below.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={buttonClasses({ variant: "primary", size: "lg" })}>
            Go to home
          </Link>
          <Link href="/calculators" className={buttonClasses({ variant: "secondary", size: "lg" })}>
            Calculator hub <Icon name="arrowRight" size={15} />
          </Link>
        </div>
        <div className="mt-14 border-t border-line pt-6">
          <p className="eyebrow mb-4">Popular calculators</p>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {suggestions.map((c) => (
              <li key={c.slug} className="border-b border-line">
                <Link href={`/calculators/${c.slug}`} className="group flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="flex items-center gap-2.5 text-ink-2 group-hover:text-accent">
                    <Icon name={c.icon} size={16} className="text-accent" />
                    {c.name}
                  </span>
                  <Icon name="arrowRight" size={14} className="text-faint group-hover:text-accent" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
