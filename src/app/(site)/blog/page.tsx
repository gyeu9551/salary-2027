import type { Metadata } from "next";
import { BLOG_POSTS } from "@/content/site";
import { PageHeader } from "@/components/ui/typography";
import { BlogIndex } from "@/components/blog-index";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on take-home pay, freelance tax, runway and planning from the Finboard team.",
};

export default function BlogPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="Journal"
        title="Notes on pay, tax and planning."
        description="Short, practical pieces that explain the maths behind the calculators."
      />
      <BlogIndex posts={BLOG_POSTS} />
    </div>
  );
}
