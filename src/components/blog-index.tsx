"use client";

import * as React from "react";
import Link from "next/link";
import type { BlogPost } from "@/content/site";
import { filterPosts, postCategories, postTags } from "@/lib/blog-filter";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";

export function BlogIndex({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [tag, setTag] = React.useState("all");

  // Deep links from the home page / footer: /blog?category=Tax or /blog?tag=loan
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const c = params.get("category");
    const t = params.get("tag");
    if (q) setQuery(q);
    if (c && posts.some((p) => p.category.toLowerCase() === c.toLowerCase())) {
      const match = posts.find((p) => p.category.toLowerCase() === c.toLowerCase());
      if (match) setCategory(match.category);
    }
    if (t) setTag(t.toLowerCase());
  }, [posts]);

  const categories = postCategories(posts);
  const tags = postTags(posts);
  const filtered = filterPosts(posts, { query, category, tag });
  const [lead, ...rest] = filtered;
  const hasFilters = query.trim() !== "" || category !== "all" || tag !== "all";

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setTag("all");
  }

  return (
    <div>
      {/* Search + category + tag filters */}
      <div className="mt-8 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Icon name="search" size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the journal — try “tax” or “runway”"
              aria-label="Search journal articles"
              className="pl-9"
            />
          </div>
          <Tabs
            items={categories}
            value={category}
            onChange={setCategory}
            ariaLabel="Filter articles by category"
            className="max-w-full overflow-x-auto no-scrollbar"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter articles by tag">
          <span className="text-2xs tracking-wide text-muted uppercase">Tags</span>
          <button
            type="button"
            onClick={() => setTag("all")}
            aria-pressed={tag === "all"}
            className={cn(
              "rounded-pill border px-2.5 py-1 text-xs transition-colors",
              tag === "all" ? "border-accent-line bg-accent-soft font-medium text-accent" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
            )}
          >
            All tags
          </button>
          {tags.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTag(tag === t.value ? "all" : t.value)}
              aria-pressed={tag === t.value}
              className={cn(
                "rounded-pill border px-2.5 py-1 text-xs transition-colors",
                tag === t.value ? "border-accent-line bg-accent-soft font-medium text-accent" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
              )}
            >
              #{t.value}
              <span className="tnum ml-1 text-2xs text-faint">{t.count}</span>
            </button>
          ))}
        </div>

        <p className="text-xs text-muted" aria-live="polite">
          Showing <span className="tnum text-ink">{filtered.length}</span> of <span className="tnum text-ink">{posts.length}</span> articles
          {query.trim() && (
            <>
              {" "}for “<span className="text-ink">{query.trim()}</span>”
            </>
          )}
          {tag !== "all" && (
            <>
              {" "}tagged <span className="text-ink">#{tag}</span>
            </>
          )}
          {hasFilters && (
            <>
              {" · "}
              <button type="button" onClick={clearFilters} className="font-medium text-accent hover:underline">
                Clear filters
              </button>
            </>
          )}
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon="search"
          title="No articles match those filters"
          description="Try a shorter word like “tax”, “loan” or “runway”, or clear the filters to see every article."
          action={
            <button type="button" onClick={clearFilters} className="text-sm font-medium text-accent hover:underline">
              Clear search and filters
            </button>
          }
        />
      ) : (
        <>
      {lead && (
      <article className="mt-10 grid gap-8 border-b border-line pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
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
          <div className="mt-4 flex flex-wrap gap-1.5">
            {lead.tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                className="rounded-pill border border-line px-2 py-0.5 text-2xs text-muted transition-colors hover:border-accent-line hover:text-accent"
              >
                #{t}
              </button>
            ))}
          </div>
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
      )}

      {rest.length > 0 && (
      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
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
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <span key={t} className="rounded-pill border border-line px-2 py-0.5 text-2xs text-muted">
                  #{t}
                </span>
              ))}
            </div>
            <Link href={`/blog/${post.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
              Read the article <Icon name="arrowRight" size={14} />
            </Link>
          </article>
        ))}
      </div>
      )}
        </>
      )}
    </div>
  );
}
