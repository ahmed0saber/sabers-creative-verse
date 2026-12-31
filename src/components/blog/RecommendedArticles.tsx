"use client";

import Link from "next/link";
import type { BlogListPost } from "@/components/blog/BlogList";
import { useReadPosts } from "@/hooks/use-read-posts";

const MAX_ARTICLES = 3;

export type RecommendedPost = Pick<BlogListPost, "slug" | "title" | "description" | "date" | "dateLabel" | "readTime">;

/** The newest articles this visitor hasn't read. `posts` is every other article, newest first. */
export const RecommendedArticles = ({ currentSlug, posts }: { currentSlug: string; posts: RecommendedPost[] }) => {
  const readPosts = useReadPosts();
  if (posts.length === 0) return null;
  const unread = posts.filter((post) => !readPosts.has(post.slug)).slice(0, MAX_ARTICLES);

  return (
    <section aria-labelledby="recommended-articles" className="mt-16">
      <h2 id="recommended-articles" className="mb-6 text-2xl font-bold">
        Recommended articles
      </h2>
      {unread.length > 0 ? (
        <ul className="divide-y divide-border">
          {unread.map((post) => (
            <li key={post.slug} className="py-6 first:pt-0 last:pb-0">
              <p className="mb-2 text-sm text-muted-foreground">
                <time dateTime={post.date}>{post.dateLabel}</time> · {post.readTime}
              </p>
              <h3 dir="auto" className="mb-2 text-lg font-semibold">
                <Link href={`/blog/${post.slug}/`} className="underline-offset-4 hover:underline">
                  {post.title}
                </Link>
              </h3>
              <p dir="auto" className="line-clamp-2 leading-relaxed text-muted-foreground">
                {post.description}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
          <p className="mb-3 text-4xl" aria-hidden="true">
            {readPosts.has(currentSlug) ? "🏆" : "👀"}
          </p>
          <p className="mb-2 text-lg font-semibold">
            {readPosts.has(currentSlug) ? "404: unread articles not found" : "This is the last one standing"}
          </p>
          <p className="text-muted-foreground">
            {readPosts.has(currentSlug)
              ? "You've read everything. Even my mom hasn't done that. Go touch some grass while I write another one."
              : "You've read all the others. Mark this one as read and there will be nothing left between you and going outside."}
          </p>
        </div>
      )}
    </section>
  );
};
