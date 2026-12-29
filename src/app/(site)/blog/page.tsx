import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_POSTS } from "@/content/site";
import { PageHeader } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on take-home pay, freelance tax, runway and planning from the Finboard team.",
};

export default function BlogPage() {
  const [lead, ...rest] = BLOG_POSTS;

  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="Journal"
        title="Notes on pay, tax and planning."
        description="Short, practical pieces that explain the maths behind the calculators."
      />

      <article className="mt-10 grid gap-8 border-b border-line pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="text-accent">{lead.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tnum">{lead.date}</span>
            <span aria-hidden="true">·</span>
            <span>{lead.readingTime}</span>
          </div>
          <h2 className="display-md mt-3 text-ink">
            <Link href={`/blog/${lead.slug}`} className="hover:text-accent">
              {lead.title}
            </Link>
          </h2>
          <p className="mt-3 max-w-xl text-base text-muted">{lead.excerpt}</p>
          <Link href={`/blog/${lead.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
            Read the article <Icon name="arrowRight" size={14} />
          </Link>
        </div>
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="eyebrow mb-4">In this article</p>
          <ul className="space-y-2.5">
            {lead.sections.map((s, i) => (
              <li key={s.heading} className="flex gap-3 text-sm text-ink-2">
                <span className="tnum text-faint">{String(i + 1).padStart(2, "0")}</span>
                {s.heading}
              </li>
            ))}
          </ul>
        </div>
      </article>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {rest.map((post) => (
          <article key={post.slug} className="border-t border-line pt-5">
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="text-accent">{post.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tnum">{post.date}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readingTime}</span>
            </div>
            <h2 className="mt-3 text-xl leading-snug font-semibold text-ink">
              <Link href={`/blog/${post.slug}`} className="hover:text-accent">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{post.excerpt}</p>
            <Link href={`/blog/${post.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
              Read the article <Icon name="arrowRight" size={14} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
