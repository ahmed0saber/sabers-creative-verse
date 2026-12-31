import type { Metadata } from "next";
import BlogList from "@/components/blog/BlogList";
import Footer from "@/components/layout/Footer";
import MentorshipBanner from "@/components/layout/MentorshipBanner";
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
        <h1 className="mb-8 text-3xl font-bold md:text-5xl">Blog</h1>

        {posts.length === 0 ? (
          <p className="text-muted-foreground">No posts yet.</p>
        ) : (
          <BlogList
            posts={posts.map(({ slug, title, description, date, readTime, tags }) => ({
              slug,
              title,
              description,
              date,
              dateLabel: formatPostDate(date),
              readTime,
              tags,
            }))}
          />
        )}
        <MentorshipBanner className="mt-16" />
      </div>
      <Footer />
    </div>
  );
}
