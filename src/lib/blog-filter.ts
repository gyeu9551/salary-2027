/*!
 * Finboard — Journal filter
 * src/lib/blog-filter.ts
 *
 * Pure search/category/tag filtering used by the Journal index.
 */

export interface FilterablePost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags?: string[];
  author?: string;
  intro?: string;
}

export interface JournalFilter {
  query?: string;
  category?: string;
  tag?: string;
}

export function postCategories<T extends FilterablePost>(posts: T[]): { value: string; label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of posts) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  return [
    { value: "all", label: "All", count: posts.length },
    ...Array.from(counts.entries()).map(([value, count]) => ({ value, label: value, count })),
  ];
}

export function postTags<T extends FilterablePost>(posts: T[]): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of posts) for (const t of p.tags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1);
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export function filterPosts<T extends FilterablePost>(posts: T[], filter: JournalFilter): T[] {
  const q = (filter.query ?? "").trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const category = filter.category && filter.category !== "all" ? filter.category : null;
  const tag = filter.tag && filter.tag !== "all" ? filter.tag.toLowerCase() : null;

  return posts.filter((p) => {
    if (category && p.category !== category) return false;
    if (tag && !(p.tags ?? []).some((t) => t.toLowerCase() === tag)) return false;
    if (words.length === 0) return true;
    const haystack = [p.title, p.excerpt, p.category, p.author ?? "", p.intro ?? "", ...(p.tags ?? [])].join(" ").toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}
