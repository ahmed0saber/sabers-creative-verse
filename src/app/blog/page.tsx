import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { profile } from "@/data/profile";
import { formatPostDate, getPosts } from "@/lib/blog";

const title = "Blog";
const description = `Articles by ${profile.name}, ${profile.jobTitle}.`;

export function generateMetadata(): Metadata {
  return {
    title,
    description,
    alternates: { canonical: "/blog/" },
    openGraph: { type: "website", url: "/blog/", title, description, images: [profile.ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [profile.ogImage] },
    // Nothing to index until the first post is published.
    ...(getPosts().length === 0 && { robots: { index: false, follow: true } }),
  };
}

export default function BlogPage() {
  const posts = getPosts();

  return (
    <div className="pt-[90px]">
      <div className="container mx-auto min-h-[70vh] max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="mb-10 text-3xl font-bold md:text-5xl">Blog</h1>

        {posts.length === 0 ? (
          <p className="text-muted-foreground">No posts yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {posts.map((post) => (
              <li key={post.slug} className="py-8 first:pt-0">
                <p className="mb-2 text-sm text-muted-foreground">
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.readTime}
                </p>
                <h2 dir="auto" className="mb-2 text-xl font-semibold md:text-2xl">
                  <Link href={`/blog/${post.slug}/`} className="underline-offset-4 hover:underline">
                    {post.title}
                  </Link>
                </h2>
                <p dir="auto" className="leading-relaxed text-muted-foreground">{post.description}</p>
                {post.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Footer />
    </div>
  );
}
