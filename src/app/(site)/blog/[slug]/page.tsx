import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_POSTS, getPost } from "@/content/site";
import { CALCULATOR_MAP } from "@/lib/calculators/registry";
import { Icon } from "@/components/ui/icons";
import { buttonClasses } from "@/components/ui/button";

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  return post ? { title: post.title, description: post.excerpt } : { title: "Article not found" };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const calc = CALCULATOR_MAP[post.relatedCalculator];
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug);

  return (
    <article className="container-page py-12 lg:py-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/blog" className="hover:text-accent">
          Journal
        </Link>
        <Icon name="chevronRight" size={13} className="text-faint" />
        <span className="truncate text-ink-2">{post.category}</span>
      </nav>

      <header className="mx-auto mt-6 max-w-3xl text-center">
        <div className="flex items-center justify-center gap-2 text-xs text-muted">
          <span className="text-accent">{post.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tnum">{post.date}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime}</span>
        </div>
        <h1 className="display-lg mt-4 text-ink">{post.title}</h1>
        <p className="mt-4 text-lg text-ink-2">{post.intro}</p>
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-2xs font-semibold text-accent">NA</span>
          {post.author}
        </div>
      </header>

      <div className="mx-auto mt-12 grid max-w-5xl gap-10 lg:grid-cols-[1fr_260px]">
        <div className="max-w-2xl space-y-8">
          {post.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-xl font-semibold tracking-tight text-ink">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-base leading-relaxed text-ink-2">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside className="space-y-6 self-start lg:sticky lg:top-24">
          <div className="rounded-lg border border-line bg-surface p-4">
            <p className="eyebrow mb-3">Key takeaways</p>
            <ul className="space-y-2.5">
              {post.keyTakeaways.map((t) => (
                <li key={t} className="flex gap-2.5 text-xs leading-relaxed text-ink-2">
                  <Icon name="check" size={14} className="mt-0.5 shrink-0 text-accent" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {calc && (
            <div className="rounded-lg border border-accent-line bg-accent-soft/50 p-4">
              <p className="eyebrow mb-2 text-accent">Try the calculator</p>
              <p className="text-sm font-medium text-ink">{calc.name}</p>
              <Link href={`/calculators/${calc.slug}`} className={buttonClasses({ variant: "primary", size: "sm", className: "mt-3 w-full" })}>
                Open calculator <Icon name="arrowRight" size={14} />
              </Link>
            </div>
          )}
        </aside>
      </div>

      <section className="mx-auto mt-16 max-w-5xl border-t border-line pt-10">
        <p className="eyebrow mb-5">More from the journal</p>
        <div className="grid gap-6 md:grid-cols-2">
          {others.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="group border-t border-line pt-4">
              <span className="text-2xs text-accent">{p.category}</span>
              <h3 className="mt-1.5 text-base leading-snug font-semibold text-ink group-hover:text-accent">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{p.readingTime}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
